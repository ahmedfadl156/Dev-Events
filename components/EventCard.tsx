import Link from "next/link";
import Image from "next/image";

interface Props {
    slug: string;
    title: string;
    image: string;
    location: string;
    date: string;
    time: string;
}

const EventCard = ({slug , title , image , location , date , time} : Props) => {
    return (
        <Link href={`/events/${slug}`} id="event-card">
            <Image src={image} alt={title} width={410} height={300} className="poster" />
            <div className="flex gap-2">
                <Image src="/icons/pin.svg" alt="location" width={14} height={14} />
                <p>{location}</p>
            </div>
            <p className="title">{title}</p>
            <div className="datetime">
                <div className="border-r-2 pr-6 mr-2 border-gray-500 flex items-center gap-2">
                    <Image src="/icons/calendar.svg" alt="date" width={14} height={14} />
                    <p>{date}</p>
                </div>
                <div>
                    <Image src="/icons/clock.svg" alt="time" width={14} height={14} />
                    <p>{time}</p>
                </div>
            </div>
        {/*  zXHwI5O0lBwLQEug  */}
        </Link>
    )
}
export default EventCard
