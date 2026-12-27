import config from '@config'

const baseUrl = config.url.workerbee

type GetParamsProps = {
    type?: string
    search?: string
    offset?: number
    limit?: number
    orderBy?: string
    sort?: 'asc' | 'desc'
    categories?: string
    highlighted?: boolean
}

export async function getJob(jobID: number): Promise<GetJobProps | string> {
    const path = `/jobs/${jobID}`
    return await fetchWrapper(path)
}

export async function getJobRow(jobID: number) {
    const path = `/jobs/${jobID}/row`
    return await fetchWrapper(path)
}

export async function getJobs(
    skills: string | null = null,
    cities: string | null = null,
    organizations: string | null = null,
    jobtypes: string | null = null,
    limit = 20,
    offset = 0
): Promise<GetJobsProps | string> {
    const queryParts = new URLSearchParams({ limit: String(limit), offset: String(offset) })

    if (skills) queryParts.append('skills', skills)
    if (cities) queryParts.append('cities', cities)
    if (organizations) queryParts.append('organizations', organizations)
    if (jobtypes) queryParts.append('jobtypes', jobtypes)

    const path = `/jobs/?${queryParts.toString()}`
    return await fetchWrapper(path)
}

export async function getEvent(eventID: number): Promise<GetEventProps | string> {
    const path = `/events/${eventID}`
    return await fetchWrapper(path)
}

export async function getEventRow(eventID: number) {
    const path = `/events/${eventID}/row`
    return await fetchWrapper(path)
}

export async function getEvents({ search, offset, limit, orderBy, sort, categories, highlighted }: GetParamsProps = {}): Promise<
    GetEventsProps | string
> {
    const queryParts = new URLSearchParams()
    if (search) queryParts.append('search', String(search))
    if (offset) queryParts.append('offset', String(offset))
    if (limit) queryParts.append('limit', String(limit))
    if (orderBy) queryParts.append('order_by', String(orderBy))
    if (sort) queryParts.append('sort', String(sort))
    if (categories) queryParts.append('categories', categories)
    if (highlighted) queryParts.append('highlighted', String(highlighted))

    const path = `/events/?${queryParts.toString()}`
    return await fetchWrapper(path)
}

export async function getEventCategoryFilters() {
    const path = '/events/categories'
    return await fetchWrapper(path)
}

export async function getJobJobtypeFilters() {
    const path = '/jobs/types'
    return await fetchWrapper(path)
}

export async function getJobSkillFilters() {
    const path = '/jobs/skills'
    return await fetchWrapper(path)
}

export async function getJobCityFilters() {
    const path = '/jobs/cities'
    return await fetchWrapper(path)
}

export async function getJobOrganizationFilters() {
    const path = '/filters/jobs/organizations'
    return await fetchWrapper(path)
}

// Albums
export async function getAlbums({ search, offset, limit, orderBy, sort }: GetParamsProps = {}): Promise<GetAlbumsProps | string> {
    const queryParts = new URLSearchParams()
    if (search) queryParts.append('search', String(search))
    if (offset) queryParts.append('offset', String(offset))
    if (limit) queryParts.append('limit', String(limit))
    if (orderBy) queryParts.append('order_by', String(orderBy))
    if (sort) queryParts.append('sort', String(sort))

    const path = `/albums?${queryParts.toString()}`
    return await fetchWrapper(path)
}

// Alerts
export async function getAlerts(alertPath: string): Promise<GetAlertProps | string> {
    const path = `/alerts/beehive?page=${alertPath}`
    return await fetchWrapper(path)
}

export async function getAlbum(albumID: number): Promise<GetAlbumProps | string> {
    const path = `/albums/${albumID}`
    return await fetchWrapper(path)
}

// Status
export async function getStatus(): Promise<MonitoringService[] | null> {
    const response = await fetchWrapper(`${config.url.beekeeper}/status`)
    return typeof response === 'string' ? null : response
}

// Music
export async function getActivity(): Promise<Music> {
    const response = await fetchWrapper(`${config.url.tekkomBot}/activity`)

    if (typeof response === 'string') {
        console.error(response)
        return {
            stats: {
                avg_seconds: 0,
                total_minutes: 0,
                total_minutes_this_year: 0,
                total_songs: 0
            },
            currentlyListening: [],
            mostPlayedAlbums: [],
            mostPlayedArtists: [],
            mostPlayedSongs: [],
            mostPlayedEpisodes: [],
            mostPlayedSongsPerDay: [],
            topFiveToday: [],
            topFiveYesterday: [],
            topFiveThisWeek: [],
            topFiveLastWeek: [],
            topFiveThisMonth: [],
            topFiveEpisodesThisMonth: [],
            topFiveEpisodesLastMonth: [],
            topFiveLastMonth: [],
            topFiveThisYear: [],
            topFiveLastYear: [],
            mostActiveUsers: [],
            mostSkippingUsers: [],
            mostLikedAlbums: [],
            mostLikedArtists: [],
            mostLikedSongs: [],
            mostLikedEpisodes: [],
            mostSkippedAlbums: [],
            mostSkippedArtists: [],
            mostSkippedSongs: [],
            mostSkippedEpisodes: [],
            mostInspiredEpisodes: [],
            mostInspiredSongs: []
        }
    }

    return response as Music
}

export async function getSafeActivity(): Promise<Music> {
    const data = await getActivity()
    data.mostActiveUsers = []
    data.mostSkippingUsers = []
    data.currentlyListening = data.currentlyListening.map((song) => ({ ...song, user_id: undefined })) as CurrentlyListening[]
    return data
}

export async function getWeather(): Promise<Weather[]> {
    const response = await fetchWrapper('https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=60.7894&lon=10.6819', {
        headers: { 'User-Agent': 'beehive https://login.no' }
    })
    if (typeof response === 'string') return []

    return response.properties.timeseries.map(
        (entry: {
            time: string
            data: { instant: { details: { air_temperature: number } }; next_1_hours?: { summary: { symbol_code: string } } }
        }) => ({
            time: entry.time,
            temperature: entry.data.instant.details.air_temperature,
            symbol: entry.data.next_1_hours?.summary.symbol_code ?? ''
        })
    )
}

async function fetchWrapper(path: string, options = {}) {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), config.timeout)
    const defaultOptions = {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json'
        },
        signal: controller.signal
    }
    const finalOptions = { ...defaultOptions, ...options }

    try {
        const response = await fetch(path.includes('http') ? path : `${baseUrl}${path}`, finalOptions)
        const data = await response.text()

        if (!response.ok) {
            throw new Error(data)
        }

        clearTimeout(timeout)
        return JSON.parse(data)
        // eslint-disable-next-line
    } catch (error: any) {
        clearTimeout(timeout)
        return JSON.stringify(error.message) || 'Unknown error! Please contact TekKom'
    }
}
