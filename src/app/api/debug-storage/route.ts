import { adminClient } from '@/lib/supabase/admin';

export async function GET() {
  try {
    /**
     * Tiny fake mp3 buffer
     */
    const buffer = Buffer.from(
      'temporary audio test'
    );

    const fileName =
      `debug-${Date.now()}.mp3`;

    /**
     * Upload
     */
    const { data, error } =
      await adminClient.storage
        .from('briefings')
        .upload(
          fileName,
          buffer,
          {
            contentType:
              'audio/mpeg',
          }
        );

    if (error) {
      console.error(
        'UPLOAD ERROR:',
        error
      );

      return Response.json(
        {
          success: false,

          error,
        },
        {
          status: 500,
        }
      );
    }

    /**
     * Public URL
     */
    const {
      data: publicUrlData,
    } = adminClient.storage
      .from('briefings')
      .getPublicUrl(
        fileName
      );

    return Response.json({
      success: true,

      uploadedPath:
        data.path,

      publicUrl:
        publicUrlData.publicUrl,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      {
        success: false,

        error,
      },
      {
        status: 500,
      }
    );
  }
}