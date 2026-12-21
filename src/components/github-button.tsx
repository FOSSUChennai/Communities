'use client';
import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import githubIcon from '../../public/githubIcon.svg';

const GitHubButton = ({ isScrolled }: { isScrolled?: boolean }) => {
  const [stars, setStarCount] = useState<number | null>(null);
  const repoUrl = `https://github.com/fossuchennai/communities`;

  useEffect(() => {
    const fetchStars = async () => {
      try {
        const response = await fetch(`https://api.github.com/repos/fossuchennai/communities`);
        if (!response.ok) {
          throw new Error('Failed to fetch repository data');
        }
        const data = await response.json();
        setStarCount(data.stargazers_count);
      } catch (error) {
        console.error('Error fetching star count:', error);
      }
    };
    fetchStars();
  }, []);

  return (
    <a
      href={repoUrl}
      target='_blank'
      rel='noopener noreferrer'
      aria-label='Contribute on GitHub'
      className={`inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium transition duration-200 sm:px-4 ${
        isScrolled
          ? 'bg-black/5 text-black hover:bg-black/10 dark:bg-white/10 dark:text-white dark:hover:bg-white/20'
          : 'bg-white text-black shadow hover:bg-gray-100 dark:bg-white/10 dark:text-white dark:hover:bg-white/20'
      }`}
    >
      <Image src={githubIcon} alt='' className='h-5 w-5 dark:invert' />
      <span className='hidden sm:inline'>Contribute</span>
      {stars !== null && <span className='max-[359px]:hidden'>{stars} ⭐</span>}
    </a>
  );
};

export default GitHubButton;
