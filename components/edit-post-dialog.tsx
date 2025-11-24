"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Upload, X } from "lucide-react"
import type { Post } from "@/app/board/page"

interface EditPostDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  post: Post
  onEditPost: (post: Post) => void
}

export function EditPostDialog({ open, onOpenChange, post, onEditPost }: EditPostDialogProps) {
  const [title, setTitle] = useState(post.title)
  const [content, setContent] = useState(post.content)
  const [author, setAuthor] = useState(post.author)
  const [grade, setGrade] = useState(post.grade.toString())
  const [classNum, setClassNum] = useState(post.class.toString())
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    setTitle(post.title)
    setContent(post.content)
    setAuthor(post.author)
    setGrade(post.grade.toString())
    setClassNum(post.class.toString())
  }, [post])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setUploading(true)

    let fileUrl = post.file_url
    let fileName = post.file_name

    if (file) {
      try {
        const formData = new FormData()
        formData.append("file", file)

        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        })

        if (!response.ok) {
          throw new Error("Upload failed")
        }

        const data = await response.json()
        fileUrl = data.url
        fileName = data.filename
      } catch (error) {
        console.error("File upload error:", error)
        alert("파일 업로드에 실패했습니다")
        setUploading(false)
        return
      }
    }

    onEditPost({
      ...post,
      title,
      content,
      grade: Number(grade),
      class: Number(classNum),
      author,
      file_url: fileUrl,
      file_name: fileName,
    })

    setFile(null)
    setUploading(false)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>게시물 수정</DialogTitle>
          <DialogDescription>게시물 내용을 수정합니다</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-grade">학년</Label>
              <Select value={grade} onValueChange={setGrade}>
                <SelectTrigger id="edit-grade">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1학년</SelectItem>
                  <SelectItem value="2">2학년</SelectItem>
                  <SelectItem value="3">3학년</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-class">반</Label>
              <Select value={classNum} onValueChange={setClassNum}>
                <SelectTrigger id="edit-class">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 10 }, (_, i) => i + 1).map((num) => (
                    <SelectItem key={num} value={num.toString()}>
                      {num}반
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-author">작성자</Label>
            <Input
              id="edit-author"
              placeholder="이름을 입력하세요"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-title">제목</Label>
            <Input
              id="edit-title"
              placeholder="제목을 입력하세요"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-content">내용</Label>
            <Textarea
              id="edit-content"
              placeholder="내용을 입력하세요"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={8}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-file">파일 첨부 (선택)</Label>
            {post.file_url && !file && <p className="text-sm text-muted-foreground">현재 파일: {post.file_name}</p>}
            <div className="flex items-center gap-2">
              <Input
                id="edit-file"
                type="file"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="flex-1"
              />
              {file && (
                <Button type="button" variant="ghost" size="sm" onClick={() => setFile(null)}>
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>
            {file && (
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <Upload className="w-4 h-4" />
                {file.name}
              </p>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              취소
            </Button>
            <Button type="submit" disabled={uploading} className="bg-blue-600 hover:bg-blue-700">
              {uploading ? "업로드 중..." : "수정하기"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
