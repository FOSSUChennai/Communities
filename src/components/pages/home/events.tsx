'use client';
import React, { useEffect, useState } from 'react';
import eventsJson from '../../../data/events.json';
import EmptyEventCard from '../../no-events-card';
import EventCard, { calculateMaxHeight } from '@/components/EventCard';
import type { Event } from '@/types/event';

const Events = () => {
  // In development, use the local JSON directly; in production it is fetched below.
  const [events, setEvents] = useState<Event[]>(() =>
    process.env.NODE_ENV === 'development' ? (eventsJson as Event[]) : []
  );
  // Create a date object for start of today
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Create a date object for end of today
  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);

  // gets the events.json file from network so that there need not be a manual deploy for each event
  useEffect(() => {
    if (process.env.NODE_ENV !== 'development') {
      fetch(
        'https://raw.githubusercontent.com/FOSSUChennai/Communities/refs/heads/main/src/data/events.json'
      )
        .then((response) => {
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          return response.json();
        })
        .then(setEvents)
        // Offline, blocked or rate limited: show the events bundled at build time
        .catch(() => setEvents(eventsJson as Event[]));
    }
  }, []);

  // sorts all events first rather than grouping into two types and then sorting
  const sortedEvents = [...events].sort(
    (a, b) => new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime()
  );

  const monthlyEvents = sortedEvents.filter((event) => {
    const eventDate = new Date(event.eventDate);
    const eventEndDate = new Date(event.eventEndDate ?? event.eventDate);
    eventEndDate.setHours(23, 59, 59, 999);

    return (
      eventDate.getMonth() === today.getMonth() &&
      eventDate.getFullYear() === today.getFullYear() &&
      eventEndDate >= today
    );
  });

  const upcomingEvents = sortedEvents.filter((event) => {
    const eventDate = new Date(event.eventDate);
    return (
      eventDate > endOfToday && // Compare with end of today
      (eventDate.getMonth() !== today.getMonth() || eventDate.getFullYear() !== today.getFullYear())
    );
  });

  const monthlyCardHeight = calculateMaxHeight(monthlyEvents);
  const upcomingCardHeight = calculateMaxHeight(upcomingEvents);

  return (
    <main className='mx-4 rounded-xl bg-white p-6 dark:bg-[#1a1a1a] md:mx-8 lg:mx-16'>
      <section>
        <h2 className='mb-3 text-lg font-normal'>
          <span className='text-[30px] font-semibold text-black dark:text-white'>this month</span>
        </h2>
        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3'>
          {monthlyEvents.length > 0 ? (
            monthlyEvents.map((event, index) => (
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
                titleHeight={monthlyCardHeight}
                alert={event.alert}
                paid={event.paid}
              />
            ))
          ) : (
            <EmptyEventCard message='No events scheduled for this month' />
          )}
        </div>
      </section>

      <section className='mt-12'>
        <h2 className='mb-3 text-lg font-normal'>
          <span className='text-[30px] font-semibold text-black dark:text-white'>upcoming</span>
        </h2>
        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3'>
          {upcomingEvents.length > 0 ? (
            upcomingEvents.map((event, index) => (
              <EventCard
                key={index}
                communityName={event.communityName}
                title={event.eventName}
                location={event.location}
                date={event.eventDate}
                endDate={event.eventEndDate}
                venue={event.eventVenue}
                link={event.eventLink}
                time={event.eventTime}
                endTime={event.eventEndTime}
                logo={event.communityLogo}
                titleHeight={upcomingCardHeight}
                alert={event.alert}
                paid={event.paid}
              />
            ))
          ) : (
            <EmptyEventCard message='No upcoming events scheduled' />
          )}
        </div>
      </section>
    </main>
  );
};

export default Events;
