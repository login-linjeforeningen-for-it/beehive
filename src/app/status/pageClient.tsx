'use client'

import { CircleCheck, CircleX } from 'lucide-react'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import en from '@text/status/en.json'
import no from '@text/status/no.json'

type StatusText = typeof en

export default function PageClient({ lang, monitoring }: { lang: Lang; monitoring: MonitoringService[] | null }) {
    const router = useRouter()
    const text = lang === 'no' ? no : en
    const services = monitoring ?? []
    const up = services.filter((service) => service.state === 'up').length

    useEffect(() => {
        const interval = setInterval(() => {
            router.refresh()
        }, 60000)

        return () => clearInterval(interval)
    }, [router])

    return (
        <div className='page-container min-h-[calc(100vh-var(--h-topbar))]'>
            <div className='page-section--normal flex flex-col gap-4 800px:gap-5'>
                <section>
                    <div className='max-w-190'>
                        <h1 className='heading-1 heading-1--top-left-corner mb-0!'>{text.title}</h1>
                        <p className='mt-3 border-l-4 border-l-(--color-primary) pl-3 text-(--color-text-regular)'>
                            {!services.length ? text.unavailable : up === services.length ? text.allOperational : text.someIssues}
                        </p>
                    </div>

                    {services.length > 0 && (
                        <>
                            <p className='mt-5 text-(--color-text-main)'>
                                {text.servicesUp}: {up}/{services.length}
                            </p>
                            <p className='mt-2 max-w-200 text-sm text-(--color-text-discreet)'>{text.legend}</p>
                        </>
                    )}
                </section>

                <section className='grid gap-4 1000px:grid-cols-2'>
                    {services.map((service) => (
                        <ServiceCard key={service.id} service={service} text={text} />
                    ))}
                </section>
            </div>
        </div>
    )
}

function ServiceCard({ service, text }: { service: MonitoringService; text: StatusText }) {
    const isUp = service.state === 'up'
    const Icon = isUp ? CircleCheck : CircleX
    const checks = service.history.slice(-30)

    return (
        <article className='min-w-0 rounded-lg bg-(--color-bg-surface) p-4 800px:p-5'>
            <div className='flex items-start justify-between gap-3'>
                <h2 className='min-w-0 wrap-break-word text-[1.1rem] font-semibold leading-tight text-(--color-text-main)'>
                    {service.name}
                </h2>
                <p className='flex shrink-0 items-center gap-1.5 text-sm font-semibold text-(--color-text-main)'>
                    <Icon className={`h-4 w-4 ${isUp ? 'text-[#23a55a]' : 'text-[#d9534f]'}`} aria-hidden />
                    {isUp ? text.up : text.down}
                </p>
            </div>

            <div className='mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-(--color-text-regular)'>
                <p>
                    {text.uptime}: {service.uptime}%
                </p>
                <p>
                    {text.responseTime}: {isUp ? `${service.time} ms` : text.notAvailable}
                </p>
            </div>

            <div
                role='img'
                aria-label={`${text.answered}: ${checks.filter((time) => time !== null).length}/${checks.length}`}
                className='mt-3 flex h-8 items-end justify-end gap-0.5'
            >
                {checks.map((time, index) => (
                    <div
                        key={index}
                        className={`max-w-1.5 flex-1 rounded-full ${
                            time === null ? 'h-3 bg-[#d9534f] in-[.light]:bg-[#db6a67]' : 'h-8 bg-[#23a55a] in-[.light]:bg-[#3fbf70]'
                        }`}
                        title={time === null ? text.down : `${time} ms`}
                    />
                ))}
            </div>
        </article>
    )
}
