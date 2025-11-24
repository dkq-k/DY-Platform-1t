"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Heart, MessageCircle, Paperclip, LogOut, Pencil, Trash2, Lock } from "lucide-react"
import { CreatePostDialog } from "@/components/create-post-dialog"
import { EditPostDialog } from "@/components/edit-post-dialog"
import { PostDetailDialog } from "@/components/post-detail-dialog"
import { ClassPasswordDialog } from "@/components/class-password-dialog"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"

export interface Post {
  id: string
  title: string
  content: string
  grade: number
  class: number
  author: string
  created_at: string
  likes: number
  file_url?: string
  file_name?: string
  class_password?: string
}

export interface Comment {
  id: string
  post_id: string
  author: string
  content: string
  created_at: string
}

export default function BoardPage() {
  const [isAdmin, setIsAdmin] = useState(false)
  const [isStudent, setIsStudent] = useState(false)
  const [selectedGrade, setSelectedGrade] = useState(1)
  const [selectedClass, setSelectedClass] = useState(1)
  const [posts, setPosts] = useState<Post[]>([])
  const [comments, setComments] = useState<Comment[]>([])
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [detailDialogOpen, setDetailDialogOpen] = useState(false)
  const [selectedPost, setSelectedPost] = useState<Post | null>(null)
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false)
  const [unlockedClasses, setUnlockedClasses] = useState<Set<string>>(new Set())
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const adminStatus = localStorage.getItem("isAdmin") === "true"
    const studentStatus = localStorage.getItem("isStudent") === "true"
    setIsAdmin(adminStatus)
    setIsStudent(studentStatus)

    const stored = localStorage.getItem("unlockedClasses")
    if (stored) {
      setUnlockedClasses(new Set(JSON.parse(stored)))
    }

    loadPosts()
    loadComments()

    const postsChannel = supabase
      .channel("posts-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "posts" }, (payload) => {
        loadPosts()
      })
      .subscribe()

    const commentsChannel = supabase
      .channel("comments-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "comments" }, (payload) => {
        loadComments()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(postsChannel)
      supabase.removeChannel(commentsChannel)
    }
  }, [])

  const loadPosts = async () => {
    try {
      const { data, error } = await supabase.from("posts").select("*").order("created_at", { ascending: false })

      if (error) {
        console.error("Error loading posts:", error)
        alert(`게시물을 불러오는데 실패했습니다: ${error.message}`)
        return
      }

      setPosts(data || [])
    } catch (err) {
      console.error("Failed to fetch posts:", err)
      alert("게시물을 불러올 수 없습니다. 네트워크 연결을 확인해주세요.")
    }
  }

  const loadComments = async () => {
    try {
      const { data, error } = await supabase.from("comments").select("*").order("created_at", { ascending: true })

      if (error) {
        console.error("Error loading comments:", error)
        alert(`댓글을 불러오는데 실패했습니다: ${error.message}`)
        return
      }

      setComments(data || [])
    } catch (err) {
      console.error("Failed to fetch comments:", err)
      alert("댓글을 불러올 수 없습니다. 네트워크 연결을 확인해주세요.")
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("isAdmin")
    localStorage.removeItem("isStudent")
    router.push("/")
  }

  const isClassUnlocked = () => {
    const classKey = `${selectedGrade}-${selectedClass}`
    return unlockedClasses.has(classKey)
  }

  const filteredPosts = posts.filter((post) => {
    if (post.grade !== selectedGrade || post.class !== selectedClass) return false

    if (isAdmin) return true

    if (!post.class_password) return true

    const classKey = `${post.grade}-${post.class}`
    return unlockedClasses.has(classKey)
  })

  const needsPassword = () => {
    if (isAdmin) return false
    if (isClassUnlocked()) return false

    return posts.some((post) => post.grade === selectedGrade && post.class === selectedClass && post.class_password)
  }

  const handlePasswordVerify = (password: string) => {
    const post = posts.find(
      (p) => p.grade === selectedGrade && p.class === selectedClass && p.class_password === password,
    )

    if (post) {
      const classKey = `${selectedGrade}-${selectedClass}`
      const newUnlocked = new Set(unlockedClasses)
      newUnlocked.add(classKey)
      setUnlockedClasses(newUnlocked)
      localStorage.setItem("unlockedClasses", JSON.stringify(Array.from(newUnlocked)))
      setPasswordDialogOpen(false)
      return true
    }
    return false
  }

  const handleCreatePost = async (post: Omit<Post, "id" | "created_at" | "likes">) => {
    try {
      const { data, error } = await supabase
        .from("posts")
        .insert({
          title: post.title,
          content: post.content,
          grade: post.grade,
          class: post.class,
          author: post.author,
          file_url: post.file_url,
          file_name: post.file_name,
          class_password: post.class_password,
          likes: 0,
        })
        .select()

      if (error) {
        console.error("Error creating post:", error)
        alert(`게시물 작성에 실패했습니다: ${error.message}`)
        return
      }

      await loadPosts()
      alert("게시물이 작성되었습니다!")
    } catch (err) {
      console.error("Unexpected error in handleCreatePost:", err)
      alert(`게시물 작성 중 오류가 발생했습니다: ${err}`)
    }
  }

  const handleEditPost = async (updatedPost: Post) => {
    const { error } = await supabase
      .from("posts")
      .update({
        title: updatedPost.title,
        content: updatedPost.content,
        grade: updatedPost.grade,
        class: updatedPost.class,
        file_url: updatedPost.file_url,
        file_name: updatedPost.file_name,
      })
      .eq("id", updatedPost.id)

    if (error) {
      console.error("Error updating post:", error)
      alert(`게시물 수정에 실패했습니다: ${error.message}`)
      return
    }

    await loadPosts()
    alert("게시물이 수정되었습니다!")
  }

  const handleDeletePost = async (postId: string) => {
    if (confirm("정말 이 게시물을 삭제하시겠습니까?")) {
      const { error } = await supabase.from("posts").delete().eq("id", postId)

      if (error) {
        console.error("Error deleting post:", error)
        alert(`게시물 삭제에 실패했습니다: ${error.message}`)
        return
      }

      await loadPosts()
      alert("게시물이 삭제되었습니다!")
    }
  }

  const handleLike = async (postId: string) => {
    const post = posts.find((p) => p.id === postId)
    if (!post) return

    const { error } = await supabase
      .from("posts")
      .update({ likes: post.likes + 1 })
      .eq("id", postId)

    if (error) {
      console.error("Error updating likes:", error)
      return
    }

    await loadPosts()
  }

  const handleAddComment = async (postId: string, content: string, author: string) => {
    const { error } = await supabase.from("comments").insert({
      post_id: postId,
      author,
      content,
    })

    if (error) {
      console.error("Error adding comment:", error)
      alert(`댓글 작성에 실패했습니다: ${error.message}`)
      return
    }

    await loadComments()
  }

  const getPostComments = (postId: string) => {
    return comments.filter((comment) => comment.post_id === postId)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="https://i.namu.wiki/i/ObQ4LgeNZBe9Mz-E8da2_QVnq2TP-xoSU0cNj9m3c5rnVv0k1ag1X9W9a28WTtUTeksCmHmOFhBjtyBrgR3k-Q.png"
              alt="덕영고등학교 로고"
              width={40}
              height={40}
              className="object-contain"
            />
            <div>
              <h1 className="text-xl font-bold text-blue-900">덕영고등학교</h1>
              <p className="text-xs text-muted-foreground">DY-Platform</p>
            </div>
          </Link>
          <div className="flex items-center gap-2">
            {isAdmin && (
              <>
                <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                  교사
                </Badge>
                <Button variant="ghost" size="sm" onClick={handleLogout}>
                  <LogOut className="w-4 h-4 mr-2" />
                  로그아웃
                </Button>
              </>
            )}
            {isStudent && (
              <>
                <Badge variant="secondary" className="bg-green-100 text-green-700">
                  학생
                </Badge>
                <Button variant="ghost" size="sm" onClick={handleLogout}>
                  <LogOut className="w-4 h-4 mr-2" />
                  로그아웃
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Grade Selection */}
        <div className="mb-6">
          <Tabs value={selectedGrade.toString()} onValueChange={(v) => setSelectedGrade(Number(v))}>
            <TabsList className="grid w-full max-w-md grid-cols-3">
              <TabsTrigger value="1">1학년</TabsTrigger>
              <TabsTrigger value="2">2학년</TabsTrigger>
              <TabsTrigger value="3">3학년</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Class Selection */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
              {selectedGrade}학년 {selectedClass}반
              {needsPassword() && <Lock className="w-5 h-5 text-muted-foreground" />}
            </h2>
            {isAdmin && (
              <Button onClick={() => setCreateDialogOpen(true)} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                게시물 작성
              </Button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 10 }, (_, i) => i + 1).map((classNum) => (
              <Button
                key={classNum}
                variant={selectedClass === classNum ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedClass(classNum)}
                className={selectedClass === classNum ? "bg-blue-600 hover:bg-blue-700" : ""}
              >
                {classNum}반
              </Button>
            ))}
          </div>
        </div>

        {needsPassword() ? (
          <Card>
            <CardContent className="py-12 text-center space-y-4">
              <Lock className="w-12 h-12 mx-auto text-muted-foreground" />
              <div>
                <p className="text-lg font-semibold mb-2">학급 비밀번호가 필요합니다</p>
                <p className="text-sm text-muted-foreground mb-4">
                  이 학급의 게시물을 보려면 선생님께서 알려주신 비밀번호를 입력하세요
                </p>
                <Button onClick={() => setPasswordDialogOpen(true)} className="bg-blue-600 hover:bg-blue-700">
                  비밀번호 입력
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredPosts.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-muted-foreground">아직 게시물이 없습니다</p>
                </CardContent>
              </Card>
            ) : (
              filteredPosts.map((post) => {
                const postComments = getPostComments(post.id)
                return (
                  <Card key={post.id} className="hover:shadow-md transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg mb-2 flex items-center gap-2">
                            {post.title}
                            {post.class_password && <Lock className="w-4 h-4 text-muted-foreground" />}
                          </CardTitle>
                          <CardDescription>
                            {post.author} · {new Date(post.created_at).toLocaleDateString("ko-KR")}
                          </CardDescription>
                        </div>
                        {isAdmin && (
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedPost(post)
                                setEditDialogOpen(true)
                              }}
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleDeletePost(post.id)}>
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                          </div>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-foreground mb-4 line-clamp-3">{post.content}</p>
                      {post.file_url && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                          <Paperclip className="w-4 h-4" />
                          <a href={post.file_url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                            {post.file_name}
                          </a>
                        </div>
                      )}
                      <div className="flex items-center gap-4">
                        <Button variant="ghost" size="sm" onClick={() => handleLike(post.id)} className="gap-2">
                          <Heart className="w-4 h-4" />
                          {post.likes}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedPost(post)
                            setDetailDialogOpen(true)
                          }}
                          className="gap-2"
                        >
                          <MessageCircle className="w-4 h-4" />
                          {postComments.length}
                        </Button>
                        <Button
                          variant="link"
                          size="sm"
                          onClick={() => {
                            setSelectedPost(post)
                            setDetailDialogOpen(true)
                          }}
                        >
                          자세히 보기
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )
              })
            )}
          </div>
        )}
      </div>

      {/* Dialogs */}
      <CreatePostDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onCreatePost={handleCreatePost}
        defaultGrade={selectedGrade}
        defaultClass={selectedClass}
      />

      {selectedPost && (
        <>
          <EditPostDialog
            open={editDialogOpen}
            onOpenChange={setEditDialogOpen}
            post={selectedPost}
            onEditPost={handleEditPost}
          />
          <PostDetailDialog
            open={detailDialogOpen}
            onOpenChange={setDetailDialogOpen}
            post={selectedPost}
            comments={getPostComments(selectedPost.id)}
            onLike={handleLike}
            onAddComment={handleAddComment}
          />
        </>
      )}

      <ClassPasswordDialog
        open={passwordDialogOpen}
        onOpenChange={setPasswordDialogOpen}
        onVerify={handlePasswordVerify}
        grade={selectedGrade}
        classNum={selectedClass}
      />
    </div>
  )
}
