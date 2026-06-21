import React from 'react'
import logoipsum from '../partnersection/partnersectionimage/logoipsum.png'
import logoipsum1 from '../partnersection/partnersectionimage/logoipsum1.png'
import logoipsum2 from '../partnersection/partnersectionimage/logoipsum2.png'
import logoipsum3 from '../partnersection/partnersectionimage/logoipsum3.png' 
import logoipsum4 from '../partnersection/partnersectionimage/logoipsum4.png'
import logoipsum5 from '../partnersection/partnersectionimage/logoipsum5.png'
import logoipsum6 from '../partnersection/partnersectionimage/logoipsum6.png'
import logoipsum7 from '../partnersection/partnersectionimage/logoipsum7.png'

const PartnerSection = () => {
  const partners = [
    {
      icon: logoipsum,
      name: "LOGOIPSUM",
      description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit tellus, luctus nec mattis pulvinar leo."
    },
    {
      icon: logoipsum1,
      name: "LOGOIPSUM",
      description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit tellus, luctus nec mattis pulvinar leo."
    },
    {
      icon: logoipsum2,
      name: "Logoipsum Brand Standard",
      description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit tellus, luctus nec mattis pulvinar leo."
    },
    {
      icon: logoipsum3,
      name: "Logoipsum",
      description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit tellus, luctus nec mattis pulvinar leo."
    },
    {
      icon: logoipsum4,
      name: "LOGOIPSUM",
      description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit tellus, luctus nec mattis pulvinar leo."
    },
    {
      icon: logoipsum5,
      name: "LOGOIPSUM",
      description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit tellus, luctus nec mattis pulvinar leo."
    },
    {
      icon: logoipsum6,
      name: "Logoipsum",
      description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit tellus, luctus nec mattis pulvinar leo."
    },
    {
      icon: logoipsum7,
      name: "Logoipsum",
      description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit tellus, luctus nec mattis pulvinar leo."
    }
  ];

  return (
    <div className="bg-white py-16">
      <div>
        {/* Header */}
        <div className="mb-16">
          <p className="text-xs tracking-widest text-gray-600 mb-4">OUR PARTNERS</p>
          <h2 className="text-5xl md:text-6xl lg:text-7xl w-[700px] leading-tight">
            Bringing People and Properties Together
          </h2>
        </div>

        {/* Partners Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {partners.map((partner, index) => (
            <div 
              key={index} 
              className="border-b border-gray-200 pb-8"
            >
              {/* Logo */}
              <div className="mb-6 h-12 flex items-center">
                <img 
                  src={partner.icon} 
                  alt={partner.name}
                  className="max-h-10 w-auto object-contain"
                />
              </div>

              {/* Description */}
              <p className="text-gray-600 text-xl leading-relaxed">
                {partner.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default PartnerSection