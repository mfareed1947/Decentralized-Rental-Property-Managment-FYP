import React from 'react';
import Avatar from '@mui/material/Avatar';
import AvatarGroup from '@mui/material/AvatarGroup';
import fariha from '../TrustedClients/TrustedClientsImage/fariha.jpg'
import jamal from '../TrustedClients/TrustedClientsImage/jamal.jpg'
import kamal from '../TrustedClients/TrustedClientsImage/kamal.jpg'
import zardari from '../TrustedClients/TrustedClientsImage/zardari.jpg'
import { FaArrowRight } from 'react-icons/fa';

export default function TrustedClients() {
  return (
    <div className="flex flex-col items-center justify-center py-8 gap-4">
      {/* Avatar Group with Text Container */}
      <div className='flex items-center gap-4'>
        {/* Avatar Group */}
        <AvatarGroup 
          max={5}
          sx={{
            '& .MuiAvatar-root': {
              width: 60,
              height: 60,
              border: '3px solid white',
            }
          }}
        >
          <Avatar alt="Jamal" src={jamal} />
          <Avatar alt="Kamal" src={kamal} />
          <Avatar alt="Fariha" src={fariha} />
          <Avatar alt="Zardari" src={zardari} />
        </AvatarGroup>

        {/* Text */}
        <p className="text-gray-700 text-sm">
          Trusted by more than <strong>1000+ clients</strong>
        </p>
      </div>

      {/* Button */}
      <button className="bg-amber-900 text-white px-6 py-3 text-sm tracking-wider hover:bg-amber-800 transition-colors flex items-center gap-4">
        LEARN MORE
        <span><FaArrowRight></FaArrowRight></span>
      </button>
    </div>
  );
}