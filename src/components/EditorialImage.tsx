import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface EditorialImageProps {
  src?: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  fallbackTitle?: string;
}

export const EditorialImage: React.FC<EditorialImageProps> = ({
  src,
  alt,
  className = '',
  imgClassName = '',
  fallbackTitle,
}) => {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EDE6DA] dark:bg-[#26221D] text-[#6E675D] dark:text-[#A89E92] px-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <BookOpen className="w-7 h-7 opacity-60 mb-3" strokeWidth={1.3} />
        {fallbackTitle ? (
          <span className="font-serif italic text-sm max-w-[20ch] leading-relaxed">
            {fallbackTitle}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-[#EDE6DA] dark:bg-[#26221D] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={`w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${imgClassName}`}
      />
    </div>
  );
};
