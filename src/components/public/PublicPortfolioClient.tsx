"use client";

import React, { useState } from "react";
import type { PortfolioInitialData } from "@/types/database";
import { Navbar } from "./Navbar";
import { HeroSection } from "./HeroSection";
import { SelectedWorksSection } from "./SelectedWorksSection";
import { FilmCollectionSection } from "./FilmCollectionSection";
import { PhotoArchiveSection } from "./PhotoArchiveSection";
import { AboutSection } from "./AboutSection";
import { ContactSection } from "./ContactSection";
import { LightboxModal, type LightboxPhotoItem } from "./LightboxModal";

interface PublicPortfolioClientProps {
  data: PortfolioInitialData;
}

export function PublicPortfolioClient({ data }: PublicPortfolioClientProps) {
  const [lightboxItems, setLightboxItems] = useState<LightboxPhotoItem[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const openLightbox = (items: LightboxPhotoItem[], startIndex: number) => {
    setLightboxItems(items);
    setLightboxIndex(startIndex);
  };

  const openSinglePhotoLightbox = (
    imageUrl: string,
    title: string,
    category?: string,
    location?: string | null
  ) => {
    openLightbox(
      [
        {
          id: `single-${title}`,
          title,
          image_url: imageUrl,
          categoryName: category,
          location,
        },
      ],
      0
    );
  };

  const visibility = data.settings.section_visibility ?? {
    selected_works: true,
    photo_archive: true,
    film_collection: true,
    about: true,
    contact: true,
  };

  return (
    <div className="min-h-screen bg-[#FAF6F0]">
      <Navbar
        profile={data.profile}
        visibility={visibility}
        isConfigured={data.isConfigured}
      />

      <main>
        <HeroSection
          profile={data.profile}
          settings={data.settings}
          visibility={visibility}
        />

        {visibility.selected_works && (
          <SelectedWorksSection
            items={data.featuredWorks}
            onOpenPhotoLightbox={openSinglePhotoLightbox}
          />
        )}

        {visibility.film_collection && (
          <FilmCollectionSection rolls={data.filmRolls} />
        )}

        {visibility.photo_archive && (
          <PhotoArchiveSection
            categories={data.categories}
            initialPhotos={data.initialPhotos}
            initialTotal={data.totalPublishedPhotos}
            onOpenLightbox={openLightbox}
          />
        )}

        {visibility.about && (
          <AboutSection
            profile={data.profile}
            projects={data.projects}
            photos={data.initialPhotos}
            totalPublishedPhotos={data.totalPublishedPhotos}
            totalRolls={data.filmRolls.length}
          />
        )}

        {visibility.contact && (
          <ContactSection profile={data.profile} settings={data.settings} />
        )}
      </main>

      <LightboxModal
        items={lightboxItems}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </div>
  );
}
