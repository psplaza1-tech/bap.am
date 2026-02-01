import Image from 'next/image'

export default function Logo({
    className = "w-12 h-12",
    src,
    alt = "Logo"
}: {
    className?: string
    src?: string | null
    alt?: string
}) {
    return (
        <Image
            src={src || "/uploads/logo/logo1.png"}
            alt={alt}
            width={160}
            height={160}
            className={className}
            priority
        />
    )
}
