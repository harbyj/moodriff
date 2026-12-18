import { requireNativeView, requireOptionalNativeModule } from 'expo';
import { forwardRef, type ComponentType } from 'react';
import { Platform, type ViewProps } from 'react-native';

/**
 * True simultaneous front + back recording (iOS, AVCaptureMultiCamSession).
 * Only present in a dev build: in Expo Go, on web, or on phones older than
 * iPhone XS / XR, `dualSupported` is false and the camera falls back to
 * recording back then front.
 */
const Native = Platform.OS === 'ios' ? requireOptionalNativeModule<{ isSupported(): boolean }>('DualCamera') : null;

export const dualSupported = (() => {
  try {
    return !!Native?.isSupported();
  } catch {
    return false;
  }
})();

export type DualResult = { back: string; front: string; duration: number };
export type DualCameraHandle = {
  startRecording(): Promise<void>;
  stopRecording(): Promise<DualResult>;
};
export type DualCameraProps = ViewProps & {
  swapped?: boolean;
  muted?: boolean;
  torch?: boolean;
  /** Where the front-camera window sits, from the top. */
  pipTop?: number;
  onReady?: () => void;
  onError?: (e: { nativeEvent: { message: string } }) => void;
};

const NativeView: ComponentType<DualCameraProps & { ref?: unknown }> | null = Native ? requireNativeView('DualCamera') : null;

export const DualCameraView = forwardRef<DualCameraHandle, DualCameraProps>(function DualCameraView(props, ref) {
  if (!NativeView) return null;
  return <NativeView {...props} ref={ref} />;
});
