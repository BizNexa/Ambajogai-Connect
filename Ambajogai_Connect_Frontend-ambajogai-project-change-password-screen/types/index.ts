export type MediaFile = {
    id: number,
    news_id: number,
    images: string,
    created_at: string,
    updated_at: string,
};
export type NewsDetailResponse = {
    id: string,
    title: string,
    description: string,
    city: string,
    created_at: string,
    media_file: MediaFile[],
    media_link: string
};