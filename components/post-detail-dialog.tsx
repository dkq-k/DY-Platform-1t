"use client"

import type React from "react"
import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Heart, MessageCircle, Download, Paperclip } from "lucide-react"
import type { Post, Comment } from "@/app/board/page"

interface PostDetailDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  post: Post
  comments: Comment[]
  onLike: (postId: string) => void
  onAddComment: (postId: string, content: string, author: string) => void
}

export function PostDetailDialog({ open, onOpenChange, post, comments, onLike, onAddComment }: PostDetailDialogProps) {
  const [commentContent, setCommentContent] = useState("")
  const [commentAuthor, setCommentAuthor] = useState("")

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault()
    if (commentContent.trim() && commentAuthor.trim()) {
      onAddComment(post.id, commentContent, commentAuthor)
      setCommentContent("")
      setCommentAuthor("")
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">{post.title}</DialogTitle>
          <p className="text-sm text-muted-foreground">
            {post.author} · {new Date(post.created_at).toLocaleDateString("ko-KR")} · {post.grade}학년 {post.class}반
          </p>
        </DialogHeader>

        <div className="space-y-6">
          {/* Content */}
          <div className="prose prose-sm max-w-none">
            <p className="whitespace-pre-wrap text-foreground">{post.content}</p>
          </div>

          {/* File Attachment */}
          {post.file_url && (
            <div className="bg-muted p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Paperclip className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{post.file_name}</span>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <a href={post.file_url} download={post.file_name} target="_blank" rel="noopener noreferrer">
                    <Download className="w-4 h-4 mr-2" />
                    다운로드
                  </a>
                </Button>
              </div>
            </div>
          )}

          {/* Likes */}
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => onLike(post.id)} className="gap-2">
              <Heart className="w-4 h-4" />
              좋아요 {post.likes}
            </Button>
          </div>

          <Separator />

          {/* Comments Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5" />
              <h3 className="font-semibold">댓글 {comments.length}</h3>
            </div>

            {/* Comment Form */}
            <form onSubmit={handleSubmitComment} className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="comment-author">이름</Label>
                <Input
                  id="comment-author"
                  placeholder="이름을 입력하세요"
                  value={commentAuthor}
                  onChange={(e) => setCommentAuthor(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="comment-content">댓글</Label>
                <Input
                  id="comment-content"
                  placeholder="댓글을 입력하세요"
                  value={commentContent}
                  onChange={(e) => setCommentContent(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" size="sm" className="bg-blue-600 hover:bg-blue-700">
                댓글 작성
              </Button>
            </form>

            <Separator />

            {/* Comments List */}
            <div className="space-y-4">
              {comments.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">아직 댓글이 없습니다</p>
              ) : (
                comments.map((comment) => (
                  <div key={comment.id} className="bg-muted p-4 rounded-lg space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-sm">{comment.author}</span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(comment.created_at).toLocaleDateString("ko-KR")}
                      </span>
                    </div>
                    <p className="text-sm text-foreground">{comment.content}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
