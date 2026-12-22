import { Bone } from '@/components/shared/Skeletons'
import { FAV_PAGE } from '@/components/favourites/unit'

/** Wishlist skeleton — page header and the 3-per-row collection grid (see FavouritesClient). */
export default function SavedLoading() {
  return (
    <main className={FAV_PAGE} aria-busy='true'>
      <div className='mx-172 mt-48 flex h-72 items-center gap-16 max-lg:mx-16 max-lg:mt-12 max-lg:h-56 max-lg:gap-10'>
        <Bone className='size-40 rounded-full max-lg:size-36' />
        <Bone className='h-32 w-160 rounded-full max-lg:h-24 max-lg:w-120' />
      </div>
      <div className='grid grid-cols-3 gap-24 px-172 pt-40 pb-80 max-lg:grid-cols-1 max-lg:gap-16 max-lg:px-16 max-lg:pt-16 md:max-lg:grid-cols-2'>
        {[0, 1, 2].map(i => (
          <div key={i} className='flex flex-col gap-20 rounded-[calc(16*var(--u))] border border-[#EBEBEB] p-20 max-lg:gap-12 max-lg:p-12'>
            <div className='flex h-200 gap-6 max-lg:h-110 max-lg:gap-4'>
              {[0, 1, 2].map(j => <Bone key={j} className='flex-1 rounded-[calc(12*var(--u))]' />)}
            </div>
            <div className='flex flex-col gap-8'>
              <Bone className='h-22 w-180 rounded-full' />
              <Bone className='h-14 w-200 rounded-full' />
            </div>
          </div>
        ))}
      </div>
    </main>
  )
}
