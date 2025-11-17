import { writeFile } from 'fs/promises';
import { join } from 'path';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData();
        const file = formData.get('file') as File;
        const title = formData.get('title') as string;

        if (!file) {
            return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
        }

        if (!title) {
            return NextResponse.json({ error: 'No title provided' }, { status: 400 });
        }

        // Convert file to buffer
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Get file extension from uploaded file
        const extension = file.name.split('.').pop()?.toLowerCase() || 'png';

        // Use title as-is with proper capitalization and spaces
        // Only remove truly problematic characters like / \ : * ? " < > |
        const sanitizedTitle = title
            .replace(/[/\\:*?"<>|]/g, '') // Remove file system invalid characters
            .trim();

        // Create filename: "Game Name.jpg"
        const filename = `${sanitizedTitle}.${extension}`;

        // Save to public directory
        const filepath = join(process.cwd(), 'public', filename);

        // Write file
        await writeFile(filepath, buffer);

        return NextResponse.json({
            success: true,
            filename: filename,
            message: 'File uploaded successfully'
        });

    } catch (error) {
        console.error('Error uploading file:', error);
        return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
    }
}