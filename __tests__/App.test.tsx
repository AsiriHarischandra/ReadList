import { render } from '@testing-library/react-native';
import App from '../App';

test('renders root app cleanly', async () => {
  const { unmount } = await render(<App />);
  await unmount();
});
