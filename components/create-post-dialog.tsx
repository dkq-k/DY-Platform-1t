"use client"

import type React from "react"
import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Upload, X, Lock } from "lucide-react"

interface CreatePostDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreatePost: (post: {
    title: string
    content: string
    grade: number
    class: number
    author: string
    file_url?: string
    file_name?: string
    class_password?: string
  }) => Promise<void>
  defaultGrade: number
  defaultClass: number
}

export function CreatePostDialog({
  open,
  onOpenChange,
  onCreatePost,
  defaultGrade,
  defaultClass,
}: CreatePostDialogProps) {
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [author, setAuthor] = useState("")
  const [grade, setGrade] = useState(defaultGrade.toString())
  const [classNum, setClassNum] = useState(defaultClass.toString())
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [classPassword, setClassPassword] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setUploading(true)

    console.log("[v0] Submitting post form...")

    let fileUrl: string | undefined
    let fileName: string | undefined

    if (file) {
      try {
        console.log("[v0] Uploading file:", file.name)

        const formData = new FormData()
        formData.append("file", file)

        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        })

        if (!response.ok) {
          const contentType = response.headers.get("content-type")
          let errorMessage = "Upload failed"

          if (contentType && contentType.includes("application/json")) {
            const errorData = await response.json()
            errorMessage = errorData.details || errorData.error || errorMessage
          } else {
            errorMessage = await response.text()
          }

          throw new Error(errorMessage)
        }

        // Parse successful response
        const data = await response.json()
        fileUrl = data.url
        fileName = data.filename

        console.log("[v0] File uploaded successfully:", fileUrl)
      } catch (error) {
        console.error("[v0] File upload error:", error)
        const errorMessage = error instanceof Error ? error.message : "알 수 없는 오류"
        alert(`파일 업로드 실패: ${errorMessage}\n\n환경 변수 BLOB_READ_WRITE_TOKEN이 설정되어 있는지 확인해주세요.`)
        setUploading(false)
        return
      }
    }

    const postData = {
      title,
      content,
      grade: Number(grade),
      class: Number(classNum),
      author,
      file_url: fileUrl,
      file_name: fileName,
      class_password: classPassword || undefined,
    }

    console.log("[v0] Creating post with data:", postData)

    try {
      await onCreatePost(postData)
      console.log("[v0] onCreatePost completed successfully")

      // Reset form
      setTitle("")
      setContent("")
      setAuthor("")
      setGrade(defaultGrade.toString())
      setClassNum(defaultClass.toString())
      setFile(null)
      setClassPassword("")
      setUploading(false)
      onOpenChange(false)
    } catch (error) {
      console.error("[v0] Error in onCreatePost:", error)
      setUploading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>게시물 작성</DialogTitle>
          <DialogDescription>학급 게시판에 새로운 게시물을 작성합니다</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="grade">학년</Label>
              <Select value={grade} onValueChange={setGrade}>
                <SelectTrigger id="grade">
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
              <Label htmlFor="class">반</Label>
              <Select value={classNum} onValueChange={setClassNum}>
                <SelectTrigger id="class">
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
            <Label htmlFor="author">작성자</Label>
            <Input
              id="author"
              placeholder="이름을 입력하세요"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="title">제목</Label>
            <Input
              id="title"
              placeholder="제목을 입력하세요"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="content">내용</Label>
            <Textarea
              id="content"
              placeholder="내용을 입력하세요"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={8}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="classPassword" className="flex items-center gap-2">
              <Lock className="w-4 h-4" />
              학급 비밀번호 (선택)
            </Label>
            <Input
              id="classPassword"
              type="text"
              placeholder="학급 비밀번호를 설정하세요 (학생들이 게시물을 보려면 이 비밀번호가 필요합니다)"
              value={classPassword}
              onChange={(e) => setClassPassword(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              비밀번호를 설정하면 해당 학급 학생들만 이 게시물을 볼 수 있습니다. 비워두면 모든 학생이 볼 수 있습니다.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="file">파일 첨부 (선택)</Label>
            <div className="flex items-center gap-2">
              <Input id="file" type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} className="flex-1" />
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
              {uploading ? "업로드 중..." : "작성하기"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
