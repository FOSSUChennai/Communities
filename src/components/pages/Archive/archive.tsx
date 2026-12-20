'use client';
import React, { useEffect, useState } from 'react';
import pastEvents from '../../../data/pastevents.json';
import EventCard, { calculateMaxHeight } from '@/components/EventCard';
import type { Event } from '@/types/event';
import LoadingAnimation from '@/components/LoadingAnimation';

const Archive = () => {
  // In development, use the local JSON directly; in production it is fetched below.
  const [events, setEvents] = useState<Event[]>(() =>
    process.env.NODE_ENV === 'development' ? (pastEvents as Event[]) : []
  );
  const [selectedCommunity, setSelectedCommunity] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Create a date object for start of today
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // gets the events.json file from network so that there need not be a manual deploy for each event
  useEffect(() => {
    if (process.env.NODE_ENV !== 'development') {
      fetch(
        'https://raw.githubusercontent.com/FOSSUChennai/Communities/refs/heads/main/src/data/pastevents.json'
      )
        .then((response) => {
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          return response.json();
        })
        .then(setEvents)
        // Offline, blocked or rate limited: show the events bundled at build time
        .catch(() => setEvents(pastEvents as Event[]));
    }
  }, []);

  // sorts all events first rather than grouping into two types and then sorting
  const sortedEvents = events
    .filter((event) => {
      if (selectedCommunity === 'all') return true;
      return event.communityName === selectedCommunity;
    })
    .sort((a, b) => {
      const dateA = new Date(a.eventDate).getTime();
      const dateB = new Date(b.eventDate).getTime();
      return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
    });

  // Get unique community names for the dropdown
  const uniqueCommunities = Array.from(new Set(events.map((event) => event.communityName))).sort();

  const archivedEvents = sortedEvents.filter((event) => {
    const eventDate = new Date(event.eventEndDate ?? event.eventDate);
    eventDate.setHours(23, 59, 59, 999);

    return eventDate <= today;
  });

  const cardHeight = calculateMaxHeight(archivedEvents);

  return (
    <main className='mx-4 rounded-xl bg-white p-6 dark:bg-[#1a1a1a] md:mx-8 lg:mx-16'>
      <section>
        <h2 className='mb-3 text-lg font-normal'>
          <span className='text-[30px] font-semibold text-black dark:text-white'>archive</span>
        </h2>

        {/* Filter and Sort Controls */}
        <div className='mb-6 flex flex-wrap items-center justify-between gap-4'>
          <div className='flex flex-wrap items-center gap-4'>
            {/* Community Filter Dropdown */}
            <div className='flex items-center gap-2'>
              <label
                htmlFor='communityFilter'
                className='text-sm font-medium text-gray-700 dark:text-gray-300'
              >
                Filter by Community:
              </label>
              <select
                id='communityFilter'
                value={selectedCommunity}
                onChange={(e) => setSelectedCommunity(e.target.value)}
                className='rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500 dark:border-[#2a2a2a] dark:bg-[#1a1a1a] dark:text-white'
              >
                <option value='all'>All Communities</option>
                {uniqueCommunities.map((community) => (
                  <option key={community} value={community}>
                    {community}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort Order Controls */}
            <div className='flex items-center gap-2'>
              <span className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                Sort by Date:
              </span>
              <div className='flex overflow-hidden rounded-md border border-gray-300 dark:border-[#2a2a2a]'>
                <button
                  onClick={() => setSortOrder('asc')}
                  className={`px-3 py-2 text-sm font-medium transition-colors ${
                    sortOrder === 'asc'
                      ? 'bg-green-500 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-50 dark:bg-[#1a1a1a] dark:text-gray-300 dark:hover:bg-[#2a2a2a]'
                  }`}
                >
                  Ascending
                </button>
                <button
                  onClick={() => setSortOrder('desc')}
                  className={`border-l border-gray-300 px-3 py-2 text-sm font-medium transition-colors dark:border-[#2a2a2a] ${
                    sortOrder === 'desc'
                      ? 'bg-green-500 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-50 dark:bg-[#1a1a1a] dark:text-gray-300 dark:hover:bg-[#2a2a2a]'
                  }`}
                >
                  Descending
                </button>
              </div>
            </div>
          </div>

          {/* Results count */}
          <div className='text-sm text-gray-600 dark:text-gray-400'>
            {archivedEvents.length} event{archivedEvents.length !== 1 ? 's' : ''} found
          </div>
        </div>

        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3'>
          {archivedEvents.length > 0 ? (
            archivedEvents.map((event, index) => (
              <EventCard
                key={index}
                communityName={event.communityName}
                location={event.location}
                title={event.eventName}
                date={event.eventDate}
                endDate={event.eventEndDate}
                venue={event.eventVenue}
                link={event.eventLink}
                time={event.eventTime}
                endTime={event.eventEndTime}
                logo={event.communityLogo}
                titleHeight={cardHeight}
                alert={event.alert}
              />
            ))
          ) : (
            <div className='col-span-full mt-10 flex flex-col items-center justify-center'>
              <LoadingAnimation />
            </div>
          )}
        </div>
      </section>
    </main>
  );
};

export default Archive;
