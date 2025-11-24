import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { SchoolCarousel } from "@/components/school-carousel"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-blue-50 relative overflow-hidden">
      <div className="absolute top-20 right-10 w-72 h-72 bg-blue-200/20 rounded-full blur-3xl" />
      <div className="absolute bottom-40 left-10 w-96 h-96 bg-indigo-200/20 rounded-full blur-3xl" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-100/10 rounded-full blur-3xl" />

      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Image
              src="https://i.namu.wiki/i/ObQ4LgeNZBe9Mz-E8da2_QVnq2TP-xoSU0cNj9m3c5rnVv0k1ag1X9W9a28WTtUTeksCmHmOFhBjtyBrgR3k-Q.png"
              alt="덕영고등학교 로고"
              width={50}
              height={50}
              className="object-contain"
            />
            <div>
              <h1 className="text-2xl font-bold text-blue-900">덕영고등학교</h1>
              <p className="text-sm text-muted-foreground">DY-Platform</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Link href="/student/login">
              <Button variant="outline" className="border-green-300 hover:bg-green-50 bg-transparent">
                학생용 로그인
              </Button>
            </Link>
            <Link href="/admin/login">
              <Button variant="outline" className="border-blue-300 hover:bg-blue-50 bg-transparent">
                교사용 로그인
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="relative z-10">
        {/* Carousel Section */}
        <section className="container mx-auto px-4 py-12">
          <div className="relative">
            <div className="absolute -inset-4 bg-gradient-to-r from-blue-400/20 via-indigo-400/20 to-blue-400/20 rounded-2xl blur-xl" />
            <div className="relative">
              <SchoolCarousel />
            </div>
          </div>
        </section>

        {/* Text Introduction Section */}
        <section className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto bg-white/90 backdrop-blur-sm rounded-xl shadow-lg border border-blue-100 p-8 md:p-12">
            <h2 className="text-3xl font-bold text-blue-900 mb-6 text-center text-balance">
              DY-Platform 오신 것을 환영합니다.
            </h2>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p className="text-lg text-pretty">
                DY-Platform은 덕영고등학교의 Padlet 공간입니다. 선생님들은 과제, 학습자료를 게시하고, 학생들은 게시물을
                확인하며 댓글과 좋아요로 소통할 수 있습니다.
              </p>
              <p className="text-pretty">
                각 학년(1~3학년)과 반(1~10반)별로 구분된 게시판을 통해 우리 반만의 소식을 빠르고 편리하게 확인하세요.
              </p>
              <div className="grid md:grid-cols-3 gap-6 pt-6">
                <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-xl border border-blue-200 hover:shadow-md transition-shadow">
                  <div className="text-2xl font-bold text-blue-600 mb-2">학급별 게시판</div>
                  <p className="text-sm">1~3학년, 1~10반별 독립된 게시 공간</p>
                </div>
                <div className="text-center p-6 bg-gradient-to-br from-indigo-50 to-indigo-100/50 rounded-xl border border-indigo-200 hover:shadow-md transition-shadow">
                  <div className="text-2xl font-bold text-indigo-600 mb-2">실시간 소통</div>
                  <p className="text-sm">댓글과 좋아요로 즉시 반응</p>
                </div>
                <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-xl border border-blue-200 hover:shadow-md transition-shadow">
                  <div className="text-2xl font-bold text-blue-600 mb-2">파일 공유</div>
                  <p className="text-sm">학습자료와 과제 파일 업로드</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Hero Section */}
        <section className="container mx-auto px-4 py-16 text-center">
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-4xl md:text-5xl font-bold text-blue-900 text-balance">DY-Platform 시작하세요.</h2>
            <p className="text-lg text-muted-foreground text-pretty">과제, 알림을 확인하고 소통하세요</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Link href="/student/login">
                <Button
                  size="lg"
                  className="bg-green-600 hover:bg-green-700 text-white shadow-lg hover:shadow-xl transition-shadow"
                >
                  학생용 로그인
                </Button>
              </Link>
              <Link href="/admin/login">
                <Button
                  size="lg"
                  className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl transition-shadow"
                >
                  교사용 로그인
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="border-t bg-white/80 backdrop-blur-sm mt-16 relative z-10">
        <div className="container mx-auto px-4 py-8 text-center text-sm text-muted-foreground">
          <p>
            © 2025{" "}
            <a
              href="https://dukyoung-h.goeyi.kr/dukyoung-h/main.do"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-blue-600 hover:underline transition-colors"
            >
              덕영고등학교 DY-Platform
            </a>
          </p>
        </div>
      </footer>
    </div>
  )
}
