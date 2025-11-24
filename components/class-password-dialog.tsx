"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Lock } from "lucide-react"

interface ClassPasswordDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onVerify: (password: string) => boolean
  grade: number
  classNum: number
}

export function ClassPasswordDialog({ open, onOpenChange, onVerify, grade, classNum }: ClassPasswordDialogProps) {
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const isValid = onVerify(password)

    if (isValid) {
      setPassword("")
      setError("")
      onOpenChange(false)
    } else {
      setError("비밀번호가 올바르지 않습니다")
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Lock className="w-5 h-5" />
            학급 비밀번호 입력
          </DialogTitle>
          <DialogDescription>
            {grade}학년 {classNum}반 게시물을 보려면 선생님께서 알려주신 비밀번호를 입력하세요
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="password">비밀번호</Label>
            <Input
              id="password"
              type="password"
              placeholder="비밀번호를 입력하세요"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                setError("")
              }}
              required
            />
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              취소
            </Button>
            <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
              확인
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
