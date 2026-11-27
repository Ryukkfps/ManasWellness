import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth-guard';
import { handleApiError } from '@/lib/api-error';
import { THEME_PRESETS, FONT_PAIRS } from '@/lib/theme-presets';
import { CONCERN_ICONS, MAX_CONCERNS, MAX_CONCERN_LABEL } from '@/lib/home-concerns';
import { BENTO_SLOT_COUNT, MAX_BENTO_ALT, isAllowedBentoUrl } from '@/lib/bento-images';

export async function GET() {
  try {
    await requireAdmin();
    const settings = await prisma.siteSettings.findFirst();
    return NextResponse.json(settings);
  } catch (error) {
    return handleApiError(error, 'Failed to fetch settings');
  }
}

export async function PUT(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const {
      themePreset, fontPair, siteName, tagline, metaDescription, crisisNotice, cookieConsentEnabled,
      concernsEyebrow, concernsHeading, concerns, bentoImages,
    } = body;

    if (themePreset && !THEME_PRESETS.some((p) => p.key === themePreset)) {
      return NextResponse.json({ error: 'Invalid theme preset' }, { status: 400 });
    }
    if (fontPair && !FONT_PAIRS.some((f) => f.key === fontPair)) {
      return NextResponse.json({ error: 'Invalid font pair' }, { status: 400 });
    }

    let cleanConcerns: { label: string; icon: string }[] | undefined;
    if (concerns !== undefined) {
      if (!Array.isArray(concerns) || concerns.length > MAX_CONCERNS) {
        return NextResponse.json({ error: `Provide up to ${MAX_CONCERNS} items` }, { status: 400 });
      }
      cleanConcerns = [];
      for (const item of concerns) {
        const label = typeof item?.label === 'string' ? item.label.trim() : '';
        if (!label || label.length > MAX_CONCERN_LABEL) {
          return NextResponse.json({ error: `Each label must be 1–${MAX_CONCERN_LABEL} characters` }, { status: 400 });
        }
        if (typeof item?.icon !== 'string' || !(item.icon in CONCERN_ICONS)) {
          return NextResponse.json({ error: 'Invalid icon' }, { status: 400 });
        }
        cleanConcerns.push({ label, icon: item.icon });
      }
    }

    let cleanBento: { url: string; alt: string }[] | undefined;
    if (bentoImages !== undefined) {
      if (!Array.isArray(bentoImages) || bentoImages.length !== BENTO_SLOT_COUNT) {
        return NextResponse.json({ error: `Provide exactly ${BENTO_SLOT_COUNT} image slots` }, { status: 400 });
      }
      cleanBento = [];
      for (const item of bentoImages) {
        const url = typeof item?.url === 'string' ? item.url.trim() : '';
        const alt = typeof item?.alt === 'string' ? item.alt.trim() : '';
        if (!isAllowedBentoUrl(url)) {
          return NextResponse.json({ error: 'Images must be uploaded through the admin' }, { status: 400 });
        }
        if (alt.length > MAX_BENTO_ALT) {
          return NextResponse.json({ error: `Alt text must be ${MAX_BENTO_ALT} characters or fewer` }, { status: 400 });
        }
        cleanBento.push({ url, alt });
      }
    }

    const data = {
      ...(cleanBento !== undefined ? { bentoImages: { set: cleanBento } } : {}),
      ...(cleanConcerns !== undefined ? { concerns: { set: cleanConcerns } } : {}),
      ...(concernsEyebrow !== undefined ? { concernsEyebrow: String(concernsEyebrow).trim() || null } : {}),
      ...(concernsHeading !== undefined ? { concernsHeading: String(concernsHeading).trim() || null } : {}),
      ...(themePreset ? { themePreset } : {}),
      ...(fontPair ? { fontPair } : {}),
      ...(siteName !== undefined ? { siteName } : {}),
      ...(tagline !== undefined ? { tagline } : {}),
      ...(metaDescription !== undefined ? { metaDescription } : {}),
      ...(crisisNotice !== undefined ? { crisisNotice } : {}),
      ...(cookieConsentEnabled !== undefined ? { cookieConsentEnabled } : {}),
    };

    const existing = await prisma.siteSettings.findFirst();
    const settings = existing
      ? await prisma.siteSettings.update({ where: { id: existing.id }, data })
      : await prisma.siteSettings.create({ data });

    return NextResponse.json(settings);
  } catch (error) {
    return handleApiError(error, 'Failed to update settings');
  }
}
