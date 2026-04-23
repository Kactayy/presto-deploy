import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import backendConfig from '../../backend.config.json';
import axios from 'axios';


export function useStore() {
  const { token } = useAuth();
  
  const navigate = useNavigate();

  const doStore = async (modifyFunction: (data: any) => any, onSuccess?: (data: any) => void) => {
    if (token === '') {
      navigate('/');
    }
    try {
      const storeGetResponse = await axios.get(`${backendConfig.BACKEND_URL}/store`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );
      let gotData = storeGetResponse.data;
      const newData = modifyFunction(gotData);
    
      const storePutResponse = await axios.put(`${backendConfig.BACKEND_URL}/store`, 
        newData,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );
      if (storePutResponse.status == 200) {
        // console.log(`PUT this data: ${JSON.stringify(newData)}`);
        if (onSuccess) {
          onSuccess(newData);
        }
      }
    } catch (error) {
      console.log(`Issue saving information: ${error}`);
      if (error) {
        alert(`Issue saving information: ${error}`);
      }
    }
  }

  return { doStore };
}
