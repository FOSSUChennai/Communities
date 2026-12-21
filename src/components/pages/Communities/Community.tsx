'use client';
import React, { useState } from 'react';
import communities from '../../../data/communities.json';
import Image from 'next/image';
import {
  DiscordLogo,
  GithubLogo,
  InstagramLogo,
  LinkedinLogo,
  MagnifyingGlass,
  MastodonLogo,
  TelegramLogo,
  XLogo,
  YoutubeLogo,
  Butterfly,
  XSquare,
  RedditLogo
} from '@phosphor-icons/react';
import HoverIcon from './HoverIcon';

type CommunityCardProps = {
  name: string;
  description: string;
  logo?: string;
  twitter?: string;
  linkedin?: string;
  discord?: string;
  website?: string;
  instagram?: string;
  bluesky?: string;
  mastodon?: string;
  telegram?: string;
  location?: string;
  youtube?: string;
  github?: string;
  reddit?: string;
  className?: string;
};

const CommunityCard = ({
  name,
  description,
  logo,
  twitter,
  linkedin,
  discord,
  website,
  location,
  instagram,
  bluesky,
  mastodon,
  telegram,
  youtube,
  github,
  reddit,
  className
}: CommunityCardProps) => {
  const [mousePosition, setMousePosition] = React.useState<{ x: number; y: number } | null>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePosition({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  const handleMouseLeave = () => {
    setMousePosition(null);
  };

  const socialLinks = [
    { Icon: LinkedinLogo, color: 'hover:text-blue-700', title: 'LinkedIn', link: linkedin },
    {
      Icon: GithubLogo,
      color: 'hover:text-black dark:hover:text-white',
      title: 'GitHub',
      link: github
    },
    { Icon: DiscordLogo, color: 'hover:text-indigo-500', title: 'Discord', link: discord },
    {
      Icon: XLogo,
      color: 'hover:text-black dark:hover:text-white',
      title: 'Twitter',
      link: twitter
    },
    { Icon: InstagramLogo, color: 'hover:text-pink-500', title: 'Instagram', link: instagram },
    { Icon: Butterfly, color: 'hover:text-blue-400', title: 'Bluesky', link: bluesky },
    { Icon: MastodonLogo, color: 'hover:text-purple-600', title: 'Mastodon', link: mastodon },
    { Icon: TelegramLogo, color: 'hover:text-blue-400', title: 'Telegram', link: telegram },
    { Icon: YoutubeLogo, color: 'hover:text-red-600', title: 'Youtube', link: youtube },
    { Icon: RedditLogo, color: 'hover:text-red-600', title: 'Reddit', link: reddit }
  ].flatMap(({ link, ...rest }) => (link ? [{ ...rest, link }] : []));

  return (
    <article
      className={`${className} group relative block rounded-lg p-[2px] transition-all duration-300 hover:scale-[1]`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div
        className='absolute inset-0 rounded-lg opacity-0 transition-opacity duration-300 group-hover:opacity-100'
        style={{
          background: mousePosition
            ? `radial-gradient(150px circle at ${mousePosition.x}px ${mousePosition.y}px, rgb(74, 222, 128), transparent 70%)`
            : 'none',
          maskImage: 'linear-gradient(#000 0 0)',
          maskComposite: 'exclude',
          WebkitMaskComposite: 'xor'
        }}
      />
      <div className='relative h-full rounded-lg border-2 border-[rgb(229,231,235)] bg-white p-4 shadow-sm transition-shadow hover:border-[rgb(255,255,255,0.5)] hover:shadow-md dark:border-[#2a2a2a] dark:bg-[#1a1a1a] dark:hover:border-[#3a3a3a]'>
        <div
          className='pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-300 group-hover:opacity-50'
          style={{
            background: mousePosition
              ? `radial-gradient(300px circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(74, 222, 128, 0.2), transparent 40%)`
              : 'none'
          }}
        />

        <div className='flex h-full flex-col'>
          <a
            href={website}
            target='_blank'
            rel='noopener noreferrer'
            className='mb-4 flex flex-shrink-0 items-center gap-4'
          >
            {logo && (
              <Image
                src={logo}
                alt={`${name} logo`}
                width={0}
                height={0}
                sizes='60vw'
                className='h-auto max-h-[80px] w-auto max-w-[80px] flex-shrink-0 rounded-sm object-cover transition-all duration-300 hover:filter-none'
              />
            )}
            <div>
              <h3
                className='line-clamp-2 break-words text-xl font-semibold text-gray-900 dark:text-white'
                title={name}
              >
                {name}
              </h3>
              <span
                className={`rounded bg-green-100 px-2 py-0.5 text-xs text-green-800 dark:bg-green-900/30 dark:text-green-400`}
              >
                {location}
              </span>
            </div>
          </a>

          <p className='line-clamp-5 flex-1 text-justify text-gray-600 dark:text-gray-400'>
            {description}
          </p>

          {socialLinks.length > 0 && (
            <div className='mt-4 flex flex-shrink-0 gap-3 border-t border-gray-100 pt-4 dark:border-[#2a2a2a]'>
              {socialLinks.map(({ Icon, color, title, link }) => (
                <HoverIcon key={title} Icon={Icon} link={link} title={title} hoverColor={color} />
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
};

const Community = () => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCommunities = communities.filter(
    (community) =>
      community.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      community.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <main className='mx-[2%] my-16 flex items-center rounded-xl bg-white p-3 shadow-2xl shadow-black/25 dark:bg-[#1a1a1a] dark:shadow-black/50 sm:mx-[10%] sm:p-6'>
      <section className='relative flex w-full flex-col py-2'>
        <div className='mb-8'>
          <h2 className='mb-4 text-3xl font-bold text-gray-900 dark:text-white'>
            Tech Communities in Tamil Nadu
          </h2>
          <div className='relative'>
            <MagnifyingGlass className='absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400' />
            <input
              type='text'
              placeholder='Search communities by name or location...'
              className='w-full rounded-lg border border-gray-200 py-2 pl-10 pr-4 focus:border-green-500 focus:outline-none dark:border-[#2a2a2a] dark:bg-[#0f0f0f] dark:text-white dark:placeholder-gray-500 dark:focus:border-green-500'
              aria-label='Search communities'
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className='grid gap-6 md:grid-cols-1 lg:grid-cols-2'>
          {filteredCommunities
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((community, index) => (
              <div key={index} className='group relative h-full'>
                <CommunityCard className='h-full' {...community} />
              </div>
            ))}
        </div>

        {filteredCommunities.length === 0 && (
          <div className='flex h-full flex-col items-center justify-center'>
            <XSquare size={100} className='mb-4 text-gray-400' weight='light' />
            <p className='mt-6 text-center text-lg text-gray-500'>
              No communities found matching your search.
            </p>
          </div>
        )}
      </section>
    </main>
  );
};

export default Community;
