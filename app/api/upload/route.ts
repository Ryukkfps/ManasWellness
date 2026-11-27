import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { requireAdmin, UnauthorizedError } from "@/lib/auth-guard";
import { IMAGE_TYPES, VIDEO_TYPES, MAX_IMAGE_BYTES, MAX_VIDEO_BYTES } from "@/lib/media";

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();

    // Refuse obviously oversized requests before buffering them (1MB of
    // headroom for the multipart envelope). Exact per-type limits are
    // enforced below once the file is parsed.
    const declaredLength = Number(request.headers.get('content-length') ?? 0);
    if (declaredLength > MAX_VIDEO_BYTES + 1024 * 1024) {
      return NextResponse.json(
        { error: `File too large. Maximum size for videos is ${MAX_VIDEO_BYTES / 1024 / 1024}MB.` },
        { status: 413 }
      );
    }

    const data = await request.formData();
    const file: File | null = data.get('file') as unknown as File;

    if (!file) {
      return NextResponse.json({ error: "No file received." }, { status: 400 });
    }

    // Validate file type
    const isVideo = file.type in VIDEO_TYPES;
    const extension = IMAGE_TYPES[file.type] ?? VIDEO_TYPES[file.type];
    if (!extension) {
      return NextResponse.json(
        { error: "Invalid file type. Use an image (JPG, PNG, GIF, WebP) or a video (MP4, WebM)." },
        { status: 400 }
      );
    }

    // Validate file size
    const maxSize = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: `File too large. Maximum size for ${isVideo ? "videos" : "images"} is ${maxSize / 1024 / 1024}MB.` },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Unique filename. The extension comes from the validated type, not the
    // user's filename, so what's stored always matches what it really is.
    const baseName = file.name.replace(/\.[^.]*$/, '').replace(/[^a-zA-Z0-9-]/g, '_').slice(0, 60) || 'upload';
    const filename = `${Date.now()}_${baseName}${extension}`;

    // Create uploads directory if it doesn't exist (outside public folder)
    const uploadsDir = path.join(process.cwd(), 'uploads');
    try {
      await mkdir(uploadsDir, { recursive: true });
    } catch (error) {
      // Directory might already exist, that's okay
    }

    // Write file to uploads directory
    const filepath = path.join(uploadsDir, filename);
    await writeFile(filepath, buffer);

    // Return the API URL path
    const publicPath = `/api/uploads/${filename}`;

    return NextResponse.json({
      success: true,
      filePath: publicPath,
      filename: filename,
      originalName: file.name,
      size: file.size
    });

  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Error uploading file:", error);
    return NextResponse.json({ error: "Failed to upload file." }, { status: 500 });
  }
}
