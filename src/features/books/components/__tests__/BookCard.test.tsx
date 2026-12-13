import { fireEvent, render } from '@testing-library/react-native';
import type { Book } from '../../types/book.types';
import { BookCard } from '../BookCard';

const sampleBook: Book = {
  id: 'OL45883W',
  title: 'Fantastic Mr. Fox',
  author: 'Roald Dahl',
  authors: ['Roald Dahl'],
  firstPublishYear: 1970,
  coverId: 8739161,
  coverUrl: 'https://covers.openlibrary.org/b/id/8739161-M.jpg',
};

describe('BookCard component', () => {
  it('renders book title, author, year, cover image and navigates with book id only', async () => {
    const onPress = jest.fn();
    const onToggleFavourite = jest.fn();

    const { getByText, getByTestId } = await render(
      <BookCard
        book={sampleBook}
        onPress={onPress}
        isFavourite={false}
        onToggleFavourite={onToggleFavourite}
      />,
    );

    expect(getByText('Fantastic Mr. Fox')).toBeTruthy();
    expect(getByText('Roald Dahl')).toBeTruthy();
    expect(getByText('1970')).toBeTruthy();
    expect(getByTestId('book-cover-image')).toBeTruthy();

    await fireEvent.press(getByTestId('book-card-OL45883W'));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(onPress).toHaveBeenCalledWith('OL45883W');
  });

  it('renders Feather book placeholder when coverUrl is null and triggers favourite toggle', async () => {
    const onPress = jest.fn();
    const onToggleFavourite = jest.fn();
    const bookWithoutCover: Book = {
      ...sampleBook,
      coverId: null,
      coverUrl: null,
    };

    const { getByTestId } = await render(
      <BookCard
        book={bookWithoutCover}
        onPress={onPress}
        isFavourite={true}
        onToggleFavourite={onToggleFavourite}
      />,
    );

    expect(getByTestId('book-cover-placeholder')).toBeTruthy();
    expect(getByTestId('icon-book')).toBeTruthy();

    const favButton = getByTestId('book-favourite-toggle-OL45883W');
    expect(favButton.props.accessibilityState).toEqual({ selected: true });

    await fireEvent.press(favButton);
    expect(onToggleFavourite).toHaveBeenCalledTimes(1);
    expect(onToggleFavourite).toHaveBeenCalledWith(bookWithoutCover);
  });
});
