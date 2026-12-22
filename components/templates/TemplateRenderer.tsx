"use client";

import { useEffect, useRef, useState } from "react";
import type { SectionKey, WeddingRenderData } from "@/types/wedding";
import { resolveTemplateVariant } from "./registry";
import { ThemeStyleProvider } from "./ThemeStyleProvider";
import { BackgroundEffect } from "./shared/BackgroundEffect";
import { EnvelopeCover } from "./shared/EnvelopeCover";
import { MusicPlayerButton } from "./shared/MusicPlayerButton";
import { WeddingNavHeader } from "./shared/WeddingNavHeader";
import { ThankYouFooter } from "./shared/ThankYouFooter";
import { HeroSection } from "./shared/sections/HeroSection";
import { CoupleSection } from "./shared/sections/CoupleSection";
import { LoveStorySection } from "./shared/sections/LoveStorySection";
import { EventsSection } from "./shared/sections/EventsSection";
import { GallerySection } from "./shared/sections/GallerySection";
import { GiftBoxSection } from "./shared/sections/GiftBoxSection";
import { RsvpSection } from "./shared/sections/RsvpSection";
import { GuestbookSection } from "./shared/sections/GuestbookSection";
import { ModernMinimalLayout } from "./themes/ModernMinimalLayout";
import { ClassicRedLayout } from "./themes/ClassicRedLayout";
import { RomanticFloralLayout } from "./themes/RomanticFloralLayout";

interface TemplateRendererProps {
  data: WeddingRenderData;
  isPreview?: boolean;
  forceEnvelopeClosed?: boolean;
  onEnvelopeOpened?: () => void;
}

export function TemplateRenderer({
  data,
  isPreview = false,
  forceEnvelopeClosed,
  onEnvelopeOpened,
}: TemplateRendererProps) {
  const variant = resolveTemplateVariant(data.templateSlug);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [envelopeOpen, setEnvelopeOpen] = useState(!data.envelopeEnabled);
  const [musicPlaying, setMusicPlaying] = useState(false);

  useEffect(() => {
    if (forceEnvelopeClosed !== undefined) {
      setEnvelopeOpen(!forceEnvelopeClosed);
    } else if (!data.envelopeEnabled) {
      setEnvelopeOpen(true);
    }
  }, [forceEnvelopeClosed, data.envelopeEnabled]);

  useEffect(() => {
    if (!data.musicConfig.enabled || !data.musicConfig.url) {
      audioRef.current?.pause();
      setMusicPlaying(false);
    }
  }, [data.musicConfig.enabled, data.musicConfig.url]);

  function handleTriggerAudio() {
    if (
      data.musicConfig.enabled &&
      data.musicConfig.url &&
      data.musicConfig.autoplay
    ) {
      audioRef.current
        ?.play()
        .then(() => setMusicPlaying(true))
        .catch(() => setMusicPlaying(false));
    }
  }

  function handleEnvelopeOpened() {
    setEnvelopeOpen(true);
    onEnvelopeOpened?.();
  }

  function handleToggleMusic() {
    const audio = audioRef.current;
    if (!audio) return;
    if (musicPlaying) {
      audio.pause();
      setMusicPlaying(false);
    } else {
      audio
        .play()
        .then(() => setMusicPlaying(true))
        .catch(() => setMusicPlaying(false));
    }
  }

  const visibleEvents =
    data.visibleEventIds !== undefined
      ? data.events.filter((e) => data.visibleEventIds!.includes(e.id))
      : data.events;

  const visibleBanks =
    data.visibleBankSides !== undefined
      ? data.bankAccounts.filter((b) => data.visibleBankSides!.includes(b.side))
      : data.bankAccounts;

  const activeGuest = data.guestContext ?? data.previewGuest ?? null;
  const guestLabel = activeGuest
    ? [activeGuest.salutation, activeGuest.name, activeGuest.companion]
        .filter(Boolean)
        .join(" ")
    : "Quý khách";

  const defaultGuestName = data.guestContext
    ? [data.guestContext.salutation, data.guestContext.name]
        .filter(Boolean)
        .join(" ")
    : "";

  const scrollEffect = data.themeConfig.scrollEffect ?? "flip-page";

  const renderSection = (key: SectionKey) => {
    switch (key) {
      case "hero":
        return (
          <HeroSection
            couple={data.coupleInfo}
            events={visibleEvents}
            variant={variant}
            guestLabel={guestLabel}
            scrollEffect={scrollEffect}
          />
        );
      case "couple":
        return (
          <CoupleSection
            couple={data.coupleInfo}
            variant={variant}
            scrollEffect={scrollEffect}
          />
        );
      case "loveStory":
        if (!isPreview && data.loveStories.length === 0) return null;
        return (
          <LoveStorySection
            stories={data.loveStories}
            scrollEffect={scrollEffect}
          />
        );
      case "events":
        if (!isPreview && visibleEvents.length === 0) return null;
        return (
          <EventsSection
            events={visibleEvents}
            weddingSlug={data.slug}
            scrollEffect={scrollEffect}
            isPreview={isPreview}
          />
        );
      case "gallery":
        if (!isPreview && data.galleryImages.length === 0) return null;
        return (
          <GallerySection
            images={data.galleryImages}
            quote={data.coupleInfo.weddingQuote}
            scrollEffect={scrollEffect}
          />
        );
      case "giftBox":
        if (!isPreview && visibleBanks.length === 0) return null;
        return (
          <GiftBoxSection
            accounts={visibleBanks}
            couple={data.coupleInfo}
            scrollEffect={scrollEffect}
          />
        );
      case "rsvp":
        return (
          <RsvpSection
            weddingSlug={data.slug}
            weddingStatus={data.status}
            events={visibleEvents}
            guestContext={data.guestContext}
            isPreview={isPreview}
          />
        );
      case "guestbook":
        return (
          <GuestbookSection
            weddingSlug={data.slug}
            defaultGuestName={defaultGuestName}
            initialEntries={data.initialGuestbook?.entries}
            initialHasMore={data.initialGuestbook?.hasMore}
            initialTotal={data.initialGuestbook?.total}
            wishSuggestions={data.wishSuggestions}
            isPreview={isPreview}
          />
        );
      default:
        return null;
    }
  };

  const enabledSections = data.themeConfig.sections.filter((s) => s.enabled);

  const LayoutComponent =
    variant === "classic-red"
      ? ClassicRedLayout
      : variant === "romantic-floral"
        ? RomanticFloralLayout
        : ModernMinimalLayout;

  const showEnvelope = data.envelopeEnabled && !envelopeOpen;
  const hasMusic = Boolean(data.musicConfig.enabled && data.musicConfig.url);
  const hasWishOrRsvp = enabledSections.some(
    (s) => s.id === "guestbook" || s.id === "rsvp"
  );

  return (
    <ThemeStyleProvider
      theme={data.themeConfig}
      className="relative min-h-screen w-full overflow-x-clip"
    >
      <BackgroundEffect
        effect={data.themeConfig.backgroundEffect}
        isPreview={isPreview}
      />

      {hasMusic && (
        <audio
          ref={audioRef}
          src={data.musicConfig.url}
          loop={data.musicConfig.loop}
          preload="none"
        />
      )}

      {showEnvelope && (
        <EnvelopeCover
          variant={variant}
          couple={data.coupleInfo}
          guestLabel={guestLabel}
          isPreview={isPreview}
          onTriggerAudio={handleTriggerAudio}
          onOpened={handleEnvelopeOpened}
        />
      )}

      <div
        className={
          showEnvelope
            ? "pointer-events-none opacity-20 select-none max-h-screen overflow-hidden"
            : ""
        }
      >
        <WeddingNavHeader
          couple={data.coupleInfo}
          enabledSections={enabledSections}
          isPreview={isPreview}
        />

        <LayoutComponent>
          {enabledSections.map((section, idx) => {
            const content = renderSection(section.id);
            if (!content) return null;
            const isTintedBand = idx % 2 === 1;
            return (
              <div
                key={section.id}
                id={`section-${section.id}`}
                className="scroll-mt-12"
                style={{
                  backgroundColor: isTintedBand
                    ? "color-mix(in srgb, var(--w-accent) 14%, var(--w-bg))"
                    : "var(--w-bg)",
                }}
              >
                {content}
              </div>
            );
          })}

          <div
            style={{
              backgroundColor:
                enabledSections.length % 2 === 1
                  ? "color-mix(in srgb, var(--w-accent) 14%, var(--w-bg))"
                  : "var(--w-bg)",
            }}
          >
            <ThankYouFooter
              couple={data.coupleInfo}
              galleryImages={data.galleryImages}
              scrollEffect={scrollEffect}
            />
          </div>
        </LayoutComponent>
      </div>

      {!showEnvelope && (hasMusic || hasWishOrRsvp) && (
        <MusicPlayerButton
          playing={musicPlaying}
          title={data.musicConfig.title}
          hasMusic={hasMusic}
          audioRef={audioRef}
          isPreview={isPreview}
          showQuickWish={hasWishOrRsvp}
          onToggle={handleToggleMusic}
        />
      )}
    </ThemeStyleProvider>
  );
}
