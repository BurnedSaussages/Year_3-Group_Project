'use client';

import Image from "next/image";

export default function GameSearchResult({ thumbnail, title, developer, rating }) {
    return (
        <>
            <div className="flex flex-row p-6">
                <Image
                    src={thumbnail}
                    width={100}
                    height={100}
                    alt='Grey placeholder image'/>
                <div className="flex flex-col p6">
                    <p>{title}</p>
                    <p>{developer}</p>
                    <p>Rating: {rating}</p>
                </div>
            </div>
        </>
    );
}