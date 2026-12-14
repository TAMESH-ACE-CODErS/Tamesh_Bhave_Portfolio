import { useEffect } from 'react';

export function JsonLd() {
  useEffect(() => {
    const payload = {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: 'Tamesh Bhave',
      url: 'https://tameshbhave.dev',
      email: 'tameshbhave1@gmail.com',
      knowsAbout: ['Full-Stack Development', 'Applied AI', 'Computer Vision', '3D WebGL', 'Design'],
    };
    const software = {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'DARK APEX',
      applicationCategory: 'WebApplication',
      operatingSystem: 'Web',
    };
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify([payload, software]);
    document.head.appendChild(script);
    return () => {
      script.remove();
    };
  }, []);

  return null;
}
