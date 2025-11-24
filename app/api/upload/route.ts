import { put } from "@vercel/blob"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    console.log("[v0] Upload API called")

    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      console.error("[v0] BLOB_READ_WRITE_TOKEN is not configured")
      return NextResponse.json(
        {
          error: "Upload failed",
          details: "BLOB_READ_WRITE_TOKEN environment variable is missing. Please add it in the Vars section.",
        },
        { status: 500 },
      )
    }

    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      console.error("[v0] No file provided in request")
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    console.log("[v0] Uploading file to Vercel Blob:", file.name, file.size, "bytes")

    let blob
    try {
      blob = await put(file.name, file, {
        access: "public",
        addRandomSuffix: true,
      })
    } catch (blobError) {
      console.error("[v0] Blob API error:", blobError)
      
      let blobErrorMessage = "Vercel Blob upload failed"
      if (blobError instanceof Error) {
        blobErrorMessage = blobError.message
      }
      
      return NextResponse.json(
        {
          error: "Upload failed",
          details: `Blob storage error: ${blobErrorMessage}. Please check that BLOB_READ_WRITE_TOKEN is correctly configured.`,
        },
        { status: 500 },
      )
    }

    console.log("[v0] File uploaded successfully:", blob.url)

    return NextResponse.json({
      url: blob.url,
      filename: file.name,
      size: file.size,
      type: file.type,
    })
  } catch (error) {
    console.error("[v0] Upload error:", error)

    let errorMessage = "Unknown error"
    if (error instanceof Error) {
      errorMessage = error.message
    } else if (typeof error === "string") {
      errorMessage = error
    }

    return NextResponse.json(
      {
        error: "Upload failed",
        details: errorMessage,
      },
      { status: 500 },
    )
  }
}
