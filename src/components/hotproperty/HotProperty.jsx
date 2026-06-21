import React from 'react'
import hotproperty from '../hotpropertyimage/hotproperty.jpg'
import { FaArrowRight } from 'react-icons/fa';
const HotProperty = () => {
  return (
    <div className="max-w-7xl mx-auto min-h-screen p-8 mt-20">
      <div>
        {/* Header */}
        <div className="mb-8">
          <p className="text-md tracking-wider text-gray-800 mb-4">HOT PROPERTY</p>
          <div className="">
            <h1 className="text-[63px] text-gray-900">From Listings to Living Spaces</h1>
            <div className="flex gap-2 mt-3">
              {/* <span className="bg-blue-500 text-white px-3 py-1 text-xs font-medium">518.2</span> */}
              {/* <span className="bg-blue-500 text-white px-3 py-1 text-xs font-medium">69.3</span> */}
            </div>
          </div>
        </div>

        {/* Property Card */}
        <div className="bg-white shadow-lg overflow-hidden flex flex-col md:flex-row">
          {/* Image Section */}
          <div className="md:w-1/2">
            <img 
              src = {hotproperty} 
              alt="Modern living room with large windows"
              className="w-full h-full object-cover"
            />
          </div>

          {/* Content Section */}
          <div className="md:w-1/2 p-12 flex flex-col justify-between bg-[#F0F0EE]">
                <div>
            <div>
                <div className='flex justify-between items-start'>
              <div className=" mb-4">
                  <h2 className="text-3xl text-gray-900 mb-2">Luxury Hill Mansion</h2>
                  <p className="text-xl text-gray-600">652o Wiegand Pike, Hawaii</p>
                </div>
                <div>
                <p className="text-4xl text-white text-brand">$3,200,000</p>
              </div>
              </div>
              </div>

              <p className=" text-gray-600 leading-relaxed mb-8 text-md">
                Morbi vel justo viverra, sollicitudin mauris viverra, gravida lorem. Suspendisse ultrices 
                elit tincidunt justo feugiat, tristique tempor nisl tincidunt. Vestibulum ullamcorper 
                mauris et tellus blandit bibendum.
              </p>

              {/* Property Details */}
              <div className="space-y-4 mb-8">
                <div className="flex justify-between items-center border-b border-[#1A1A1E20] pb-3">
                  <span className="text-gray-900 text-brand">3</span>
                  <span className="text-xs text-gray-500 tracking-wider text-brand">BEDROOMS</span>
                </div>
                <div className="flex justify-between items-center border-b border-[#1A1A1E20] pb-3">
                  <span className="text-gray-900 text-brand">2</span>
                  <span className="text-xs text-gray-500 tracking-wider text-brand">BATHROOMS</span>
                </div>
                <div className="flex justify-between items-center border-b border-[#1A1A1E20] pb-3">
                  <span className="text-gray-900 text-brand">4,400</span>
                  <span className="text-xs text-gray-500 tracking-wider text-brand">SQ FT</span>
                </div>
              </div>
            </div>

            {/* Button */}
            <button className="flex items-center gap-6 bg-brand hover:bg-brand text-white px-6 py-3 text-sm tracking-wider cursor-pointer transition-all transform hover:scale-105 ease-in-out hover:bg-[#56291f] rounded-sm self-start">
              LEARN MORE <FaArrowRight></FaArrowRight>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HotProperty