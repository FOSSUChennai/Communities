'use client';
import React, { useEffect, useRef, useState } from 'react';
import eventsJson from '../../../data/events.json';
import { MapPin, Warning } from '@phosphor-icons/react';
import EmptyEventCard from '../../no-events-card';
import Image from 'next/image';
import AddToCalendar from '@/components/AddToCalendar';
import type { Event } from '@/types/event';

type EventCardProps = {
  communityName: string;
  title: string;
  date: string;
  endDate?: string;
  location: string;
  venue: string;
  time: string;
  endTime?: string;
  link: string;
  logo?: string;
  isMonthly: boolean;
  alert?: {
    message: string;
    type?: 'postponed' | 'venue-change' | 'cancelled' | 'general';
  };
  paid?: boolean;
};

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
          if (!response.ok) {
            // If the fetch fails or in development mode, use the local eventsJson
            setEvents(eventsJson as Event[]);
            return null;
          }
          return response.json();
        })
        .then((json) => {
          if (json) {
            setEvents(json);
          }
        });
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

  const calculateMaxHeight = (events: Event[]) => {
    if (events.length === 0) return 100;
    const longestTitle = events.reduce((max, event) => {
      return event.eventName.length > max.length ? event.eventName : max;
    }, '');
    const baseHeight = 24;
    const charsPerLine = 35;
    const lines = Math.ceil(longestTitle.length / charsPerLine);
    return Math.max(100, lines * baseHeight);
  };

  const monthlyCardHeight = calculateMaxHeight(monthlyEvents);
  const upcomingCardHeight = calculateMaxHeight(upcomingEvents);

  const EventCard: React.FC<EventCardProps> = ({
    communityName,
    title,
    date,
    endDate,
    location,
    venue,
    time,
    endTime,
    link,
    logo,
    isMonthly,
    alert,
    paid
  }) => {
    const [mousePosition, setMousePosition] = React.useState<{
      x: number;
      y: number;
    } | null>(null);
    const [isOverflowing, setIsOverflowing] = useState(false);
    const [showAlert, setShowAlert] = useState(false);
    const [tooltipPlacement, setTooltipPlacement] = useState<'left' | 'right' | 'center'>('left');
    const communityNameRef = useRef<HTMLSpanElement>(null);
    const alertContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      if (showAlert && alertContainerRef.current) {
        const rect = alertContainerRef.current.getBoundingClientRect();
        const tooltipWidth = 256;
        if (rect.left + tooltipWidth > window.innerWidth) {
          setTooltipPlacement('right');
        } else if (rect.left < tooltipWidth / 2) {
          setTooltipPlacement('center');
        } else {
          setTooltipPlacement('left');
        }
      }
    }, [showAlert]);

    useEffect(() => {
      const checkOverflow = () => {
        if (communityNameRef.current) {
          setIsOverflowing(
            communityNameRef.current.scrollWidth > communityNameRef.current.clientWidth
          );
        }
      };

      checkOverflow();
      window.addEventListener('resize', checkOverflow);
      return () => window.removeEventListener('resize', checkOverflow);
    }, [communityName]);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      setMousePosition({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      });
    };

    const validateAndFormatVenue = (venue: string): string => {
      // Trim extra spaces and convert to Proper Case
      return venue
        .trim()
        .split(' ')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
    };

    const handleMouseLeave = () => {
      setMousePosition(null);
    };

    const formattedDate = endDate && endDate !== date ? `${date} to ${endDate}` : date;
    const formattedTime = endTime && endTime !== time ? `${time} to ${endTime}` : time;

    return (
      <div
        className='group relative block cursor-pointer rounded-lg p-[2px] transition-all duration-300'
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
          <div className='relative flex flex-wrap items-center justify-between gap-2'>
            <div className='flex items-center gap-2'>
              {isOverflowing ? (
                <Tooltip content={communityName}>
                  <div className='rounded-md border-2 border-black bg-white px-2 py-1 text-xs text-black dark:border-white dark:bg-[#1a1a1a] dark:text-white'>
                    <span ref={communityNameRef} className='block max-w-[200px] truncate'>
                      {communityName}
                    </span>
                  </div>
                </Tooltip>
              ) : (
                <div className='rounded-md border-2 border-black bg-white px-2 py-1 text-xs text-black dark:border-white dark:bg-[#1a1a1a] dark:text-white'>
                  <span ref={communityNameRef} className='block max-w-[200px] truncate'>
                    {communityName}
                  </span>
                </div>
              )}
              {/* Alert Icon - positioned right next to community name badge */}
              {alert && (
                <div ref={alertContainerRef} className='relative'>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setShowAlert(!showAlert);
                    }}
                    onMouseEnter={() => setShowAlert(true)}
                    onMouseLeave={() => setShowAlert(false)}
                    className='relative rounded-full bg-yellow-400 p-1.5 text-yellow-900 shadow-md transition-colors hover:bg-yellow-500'
                    aria-label='Event alert'
                  >
                    <Warning size={16} weight='fill' />
                  </button>

                  {/* Alert Tooltip */}
                  {showAlert && (
                    <div
                      className={`absolute top-8 z-50 w-64 rounded-lg border-2 border-yellow-300 bg-yellow-50 p-3 shadow-lg ${
                        tooltipPlacement === 'right'
                          ? 'left-auto right-0'
                          : tooltipPlacement === 'center'
                            ? 'left-1/2 -translate-x-1/2'
                            : 'left-0'
                      }`}
                    >
                      <div>
                        <p className='text-sm font-semibold text-yellow-900'>
                          {alert.type === 'postponed' && 'Event Postponed'}
                          {alert.type === 'venue-change' && 'Venue Changed'}
                          {alert.type === 'cancelled' && 'Event Cancelled'}
                          {(!alert.type ||
                            alert.type === 'general' ||
                            !['postponed', 'venue-change', 'cancelled'].includes(alert.type)) &&
                            'Important Notice'}
                        </p>
                        <p className='mt-1 text-xs text-yellow-800'>{alert.message}</p>
                      </div>
                      <div className='absolute -top-2 left-4 h-3 w-3 rotate-45 border-l-2 border-t-2 border-yellow-300 bg-yellow-50' />
                    </div>
                  )}
                </div>
              )}
            </div>
            {logo && (
              <Image
                src={logo}
                alt={`${title} logo`}
                width={24}
                height={24}
                className='rounded-sm object-cover filter transition-all duration-300 hover:filter-none'
              />
            )}
          </div>

          <a
            href={link}
            target='_blank'
            rel='noopener noreferrer'
            className='block'
            aria-label={`View details for ${title} event`}
          >
            <h3
              className={`mb-2 mt-3 text-xl font-medium text-black transition-all duration-300 dark:text-white`}
              style={{
                height: `${isMonthly ? monthlyCardHeight : upcomingCardHeight}px`,
                overflow: 'hidden'
              }}
              title={title}
            >
              {title}
            </h3>
          </a>

          <div className='flex flex-col gap-2 text-sm text-gray-600 dark:text-gray-400'>
            <div className='flex flex-wrap items-center gap-2'>
              <span
                className={`rounded bg-green-100 px-2 py-0.5 text-xs text-green-800 dark:bg-green-900/30 dark:text-green-400`}
              >
                {location}
              </span>
              <span
                className={`rounded bg-blue-100 px-2 py-0.5 text-xs text-blue-800 dark:bg-blue-900/30 dark:text-blue-400`}
              >
                {formattedDate}
              </span>
              {typeof paid === 'boolean' && (
                <span
                  className={`rounded px-2 py-0.5 text-xs ${
                    paid ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {paid ? 'PAID' : 'FREE'}
                </span>
              )}
              <span
                className={`rounded bg-yellow-100 px-2 py-0.5 text-xs text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400`}
              >
                {formattedTime}
              </span>
              <span className='shrink-0'>
                <AddToCalendar
                  eventTitle={title}
                  eventVenue={venue}
                  eventDate={date}
                  eventEndDate={endDate}
                  eventLink={link}
                />
              </span>
            </div>
            <a
              href={link}
              target='_blank'
              rel='noopener noreferrer'
              className='mt-auto flex flex-grow flex-col justify-end'
              aria-label={`View details for ${title} event venue`}
            >
              <span className='mt-4 flex items-start gap-1 text-xs'>
                <MapPin size={16} className='min-w-[16px]' />{' '}
                <span className='break-words'>{validateAndFormatVenue(venue)}</span>{' '}
              </span>
            </a>
          </div>
        </div>
      </div>
    );
  };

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
                isMonthly={true}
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
                isMonthly={false}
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

interface TooltipProps {
  content: string;
  children: React.ReactNode;
}

function Tooltip({ content, children }: TooltipProps) {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div className='relative inline-block'>
      <div onMouseEnter={() => setShowTooltip(true)} onMouseLeave={() => setShowTooltip(false)}>
        {children}
      </div>
      {showTooltip && (
        <div className='absolute -top-12 left-1/2 z-50 -translate-x-1/2 transform whitespace-nowrap rounded-md border-2 border-gray-800 bg-gray-100 px-2 py-1 text-xs text-gray-800 shadow-lg dark:border-gray-600 dark:bg-[#2a2a2a] dark:text-gray-200'>
          {content}
          <div className='absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 transform bg-gray-100 dark:bg-[#2a2a2a]' />
        </div>
      )}
    </div>
  );
}
