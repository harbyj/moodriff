import { Asset, requestPermissionsAsync } from 'expo-media-library';
import { Platform } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import { toast } from './ui';

/** Save a local image or video file to Photos. */
export async function saveToPhotos(uri: string, what = 'Saved to Photos') {
  if (Platform.OS === 'web') {
    toast('Saving works in the app on your phone');
    return false;
  }
  try {
    const perm = await requestPermissionsAsync(true);
    if (!perm.granted) {
      toast('Allow Photos access in Settings to save');
      return false;
    }
    await Asset.create(uri);
    toast(what);
    return true;
  } catch {
    toast('Could not save. Try again');
    return false;
  }
}

/** Render a view to a PNG and save it to Photos. */
export async function captureToPhotos(view: Parameters<typeof captureRef>[0] | null, what = 'Saved to Photos') {
  if (!view || Platform.OS === 'web') {
    toast('Saving works in the app on your phone');
    return false;
  }
  try {
    const uri = await captureRef(view, { format: 'png', quality: 1, result: 'tmpfile' });
    return saveToPhotos(uri, what);
  } catch {
    toast('Could not save. Try again');
    return false;
  }
}
