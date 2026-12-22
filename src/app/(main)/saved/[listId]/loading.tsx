import { Bone } from '@/components/shared/Skeletons'
import { FAV_PAGE } from '@/components/favourites/unit'

/** List skeleton — page header, meta line and the 4-per-row place cards (see ListDetailClient). */
export default function SavedListLoading() {
  return (
    <main className={FAV_PAGE} aria-busy='true'>
      <div className='mx-172 mt-48 flex h-72 items-center gap-16 max-lg:mx-16 max-lg:mt-12 max-lg:h-56 max-lg:gap-10'>
        <Bone className='size-40 rounded-full max-lg:size-36' />
        <Bone className='h-32 w-240 rounded-full max-lg:h-24 max-lg:w-160' />
      </div>
      <div className='flex flex-col gap-40 px-172 pt-4 pb-80 max-lg:gap-16 max-lg:px-16 max-lg:pt-2'>
        <Bone className='h-16 w-200 rounded-full' />
        <div className='grid grid-cols-4 gap-24 max-lg:grid-cols-1 max-lg:gap-12 md:max-lg:grid-cols-2'>
          {[0, 1, 2, 3].map(i => (
            <div key={i} className='flex flex-col gap-16 rounded-[calc(16*var(--u))] border border-[#EBEBEB] p-16 max-lg:gap-12 max-lg:p-12'>
              <Bone className='h-208 rounded-[calc(12*var(--u))] max-lg:h-180' />
              <div className='flex flex-col gap-8'>
                <Bone className='h-20 w-180 rounded-full' />
                <Bone className='h-12 w-200 rounded-full' />
                <Bone className='h-16 w-120 rounded-full' />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
