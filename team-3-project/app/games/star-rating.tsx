import Image from "next/image";

export default function StarRating({ rating, reviews }) {
    const fills = [
        (rating>=1) ? "filled" : (rating>=0.5) ? "half" : "empty",
        (rating>=2) ? "filled" : (rating>=1.5) ? "half" : "empty",
        (rating>=3) ? "filled" : (rating>=2.5) ? "half" : "empty",
        (rating>=4) ? "filled" : (rating>=3.5) ? "half" : "empty",
        (rating>=5) ? "filled" : (rating>=4.5) ? "half" : "empty",
    ];
    return (
        <div className="flex">
            <Image src={`/./star-${fills[0]}.svg`} width={24} height={24} alt="Filled star"/>
            <Image src={`/./star-${fills[1]}.svg`} width={24} height={24} alt="Filled star"/>
            <Image src={`/./star-${fills[2]}.svg`} width={24} height={24} alt="Filled star"/>
            <Image src={`/./star-${fills[3]}.svg`} width={24} height={24} alt="Filled star"/>
            <Image src={`/./star-${fills[4]}.svg`} width={24} height={24} alt="Filled star"/>
            <p className="pl-2">{rating} ({reviews} reviews)</p>
        </div>
    );
}