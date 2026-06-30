import { prisma } from '@/lib/prisma';
import { getSession, hasAccess } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    let settings = await prisma.websiteSettings.findFirst();

    // If no settings exist, create a blank default one
    if (!settings) {
      settings = await prisma.websiteSettings.create({
        data: {
          companyName: 'Corporate CMS',
          email: 'info@corporate.com',
          themePrimaryColor: '#3b82f6',
          themeSecondaryColor: '#14b8a6',
          themeBackgroundColor: '#0b0f19',
          themeSurfaceColor: '#1f2937',
          themeTextColor: '#f9fafb',
        },
      });
    }

    return NextResponse.json(settings);
  } catch (error) {
    console.error('Failed to fetch settings:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getSession();
    if (!session || !hasAccess(session.role, ['ADMIN_CONTENT'])) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const {
      companyName,
      logoUrl,
      faviconUrl,
      email,
      phone,
      whatsapp,
      address,
      socialLinks,
      footerText,
      googleMapIframe,
      seoDefaultTitle,
      seoDefaultDescription,
      themePrimaryColor,
      themeSecondaryColor,
      themeBackgroundColor,
      themeSurfaceColor,
      themeTextColor,
    } = body;

    const existing = await prisma.websiteSettings.findFirst();

    let settings;
    if (existing) {
      settings = await prisma.websiteSettings.update({
        where: { id: existing.id },
        data: {
          companyName,
          logoUrl,
          faviconUrl,
          email,
          phone,
          whatsapp,
          address,
          socialLinks: socialLinks || {},
          footerText,
          googleMapIframe,
          seoDefaultTitle,
          seoDefaultDescription,
          themePrimaryColor,
          themeSecondaryColor,
          themeBackgroundColor,
          themeSurfaceColor,
          themeTextColor,
        },
      });
    } else {
      settings = await prisma.websiteSettings.create({
        data: {
          companyName,
          logoUrl,
          faviconUrl,
          email,
          phone,
          whatsapp,
          address,
          socialLinks: socialLinks || {},
          footerText,
          googleMapIframe,
          seoDefaultTitle,
          seoDefaultDescription,
          themePrimaryColor,
          themeSecondaryColor,
          themeBackgroundColor,
          themeSurfaceColor,
          themeTextColor,
        },
      });
    }

    return NextResponse.json(settings);
  } catch (error) {
    console.error('Failed to update settings:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
