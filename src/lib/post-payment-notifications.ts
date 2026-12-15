import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { getAppUrl } from "@/lib/utils";

interface PostPaymentNotificationParams {
  email: string;
  name: string;
  whatsapp?: string | null;
  planName: string;
  orderId: string;
  claimToken?: string | null;
  inviteCode?: string | null;
  passwordSetRequired: boolean;
}

/**
 * Mengirim tautan akses cadangan via Email (Resend API atau fallback Supabase Magic Link)
 * dan pesan WhatsApp otomatis (Fonnte API bila FONNTE_TOKEN dikonfigurasi).
 * Selalu non-blocking: kegagalan notifikasi tidak pernah membatalkan aktivasi pembayaran.
 */
export async function sendPostPaymentAccessNotifications(
  params: PostPaymentNotificationParams
): Promise<void> {
  const appUrl = getAppUrl();
  const accessUrl =
    params.claimToken && params.passwordSetRequired
      ? `${appUrl}/claim-account?token=${encodeURIComponent(params.claimToken)}`
      : `${appUrl}/login`;
  const inviteUrl = params.inviteCode
    ? `${appUrl}/join/${encodeURIComponent(params.inviteCode)}`
    : null;

  await Promise.allSettled([
    sendBackupEmail({ ...params, accessUrl, inviteUrl }),
    sendBackupWhatsapp({ ...params, accessUrl, inviteUrl }),
  ]);
}

async function sendBackupEmail(
  params: PostPaymentNotificationParams & {
    accessUrl: string;
    inviteUrl: string | null;
  }
): Promise<void> {
  try {
    const resendApiKey = process.env.RESEND_API_KEY;
    const fromEmail =
      process.env.RESEND_FROM_EMAIL || "NikahPlan <noreply@nikahplan.id>";

    if (resendApiKey) {
      const html = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Poppins', 'Segoe UI', sans-serif; max-width: 520px; margin: 0 auto; color: #323338;">
          <h2 style="margin-bottom: 8px;">Selamat ${params.name}! Pembayaran NikahPlan Berhasil 🎉</h2>
          <p style="color: #535768; font-size: 14px; line-height: 1.6;">
            Paket <strong>${params.planName}</strong> (Order <code>${params.orderId}</code>) sudah aktif di akun <strong>${params.email}</strong>.
          </p>
          <p style="margin: 24px 0;">
            <a href="${params.accessUrl}" style="display: inline-block; background: #6161ff; color: #FFFFFF; padding: 12px 24px; border-radius: 40px; text-decoration: none; font-weight: 500; font-size: 14px;">
              ${params.passwordSetRequired ? "Buat Password & Masuk Workspace" : "Masuk ke Workspace"}
            </a>
          </p>
          ${
            params.inviteUrl
              ? `<p style="color: #535768; font-size: 13px; line-height: 1.6;">
                  <strong>Undang Pasangan Gratis:</strong><br/>
                  Bagikan tautan ini ke pasangan Anda agar bisa kolaborasi di workspace yang sama:<br/>
                  <a href="${params.inviteUrl}">${params.inviteUrl}</a>
                </p>`
              : ""
          }
          <p style="color: #8A94A6; font-size: 12px; margin-top: 24px;">
            Simpan email ini sebagai cadangan akses apabila browser Anda tertutup.
          </p>
        </div>
      `;

      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [params.email],
          subject: `Akses NikahPlan Aktif — ${params.planName} (${params.orderId})`,
          html,
        }),
      });

      if (!res.ok) {
        console.warn(
          "[PostPaymentNotification] Resend email failed:",
          res.status
        );
      }
      return;
    }

    // Fallback gratis: kirim Supabase Auth Magic Link agar user selalu punya tautan masuk cadangan di inbox
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (supabaseUrl && supabaseAnonKey) {
      const anon = createSupabaseClient(supabaseUrl, supabaseAnonKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const appUrl = getAppUrl();
      await anon.auth.signInWithOtp({
        email: params.email,
        options: {
          shouldCreateUser: false,
          emailRedirectTo: `${appUrl}/auth/callback?next=/onboarding`,
        },
      });
    }
  } catch (err) {
    console.warn("[PostPaymentNotification] Email dispatch error:", err);
  }
}

async function sendBackupWhatsapp(
  params: PostPaymentNotificationParams & {
    accessUrl: string;
    inviteUrl: string | null;
  }
): Promise<void> {
  try {
    const fonnteToken = process.env.FONNTE_TOKEN;
    if (!fonnteToken || !params.whatsapp) {
      return;
    }

    const lines = [
      `Halo ${params.name}! Pembayaran *${params.planName}* di *NikahPlan* sudah LUNAS (Order: ${params.orderId}).`,
      "",
      params.passwordSetRequired
        ? `Klik tautan berikut untuk buat kata sandi & langsung masuk ke workspace Anda:\n${params.accessUrl}`
        : `Klik tautan berikut untuk masuk ke workspace Anda:\n${params.accessUrl}`,
    ];

    if (params.inviteUrl) {
      lines.push(
        "",
        `Tautan undang pasangan gratis (1 workspace berdua):\n${params.inviteUrl}`
      );
    }

    const res = await fetch("https://api.fonnte.com/send", {
      method: "POST",
      headers: {
        Authorization: fonnteToken,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        target: params.whatsapp,
        message: lines.join("\n"),
      }),
    });

    if (!res.ok) {
      console.warn(
        "[PostPaymentNotification] Fonnte WA failed:",
        res.status
      );
    }
  } catch (err) {
    console.warn("[PostPaymentNotification] WA dispatch error:", err);
  }
}
