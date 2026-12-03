import React from 'react';
import { useHeaderHeight } from '../hooks/useHeaderHeight';

export default function HeroSection({ 
  children, 
  className = '',
  background = 'bg-gradient-hero',
  backgroundImage = '',
  fullHeight = false,
  containerClassName = 'container py-16 md:py-24',
  onClick = null,
  customHeight = null,
  skipHeaderPadding = false
}) {
  const headerHeight = useHeaderHeight();

  const sectionStyle = {
    paddingTop: skipHeaderPadding ? '0' : `${headerHeight}px`
  };

  if (fullHeight) {
    sectionStyle.height = '100vh';
  }

  if (customHeight) {
    sectionStyle.height = customHeight;
  }

  if (backgroundImage) {
    sectionStyle.backgroundImage = `url(${backgroundImage})`;
    sectionStyle.backgroundSize = 'cover';
    sectionStyle.backgroundPosition = 'center center';
    sectionStyle.backgroundRepeat = 'no-repeat';
  }

  const containerStyle = backgroundImage ? {
    backgroundImage: `url(${backgroundImage})`,
    backgroundSize: 'contain',
    backgroundPosition: 'center center',
    backgroundRepeat: 'no-repeat',
    imageRendering: 'crisp-edges'
  } : {};

  const SectionContent = (
    <section
      className={`${background} text-white ${className} ${onClick ? 'cursor-pointer' : ''}`}
      style={sectionStyle}
      onClick={onClick}
    >
      <div className={`${containerClassName} ${fullHeight ? 'flex items-center h-full' : ''}`} style={containerStyle}>
        {children}
      </div>
    </section>
  );

  return SectionContent;
}