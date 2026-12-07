import { useState } from 'react';
import toast from 'react-hot-toast';
import { errorMessage } from '../api/client';

export default function useAction() {
  const [busy, setBusy] = useState(false);

  const run = async (request, successMessage) => {
    setBusy(true);
    try {
      const result = await request();
      if (successMessage) toast.success(successMessage);
      return result || true;
    } catch (error) {
      toast.error(errorMessage(error));
      return false;
    } finally {
      setBusy(false);
    }
  };

  return { busy, run };
}
