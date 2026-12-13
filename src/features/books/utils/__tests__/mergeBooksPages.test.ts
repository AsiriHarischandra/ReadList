import type { Book, BooksPage } from '../../types/book.types';
import { dedupeBooksById, mergeBooksPages } from '../mergeBooksPages';

function makeBook(id: string, title = `Book ${id}`): Book {
  return {
    id,
    title,
    author: 'Test Author',
    authors: ['Test Author'],
    firstPublishYear: 2020,
    coverId: 123,
    coverUrl: 'https://covers.openlibrary.org/b/id/123-M.jpg',
  };
}

describe('dedupeBooksById', () => {
  it('removes duplicate books by id while preserving first-seen order', () => {
    const input = [
      makeBook('OL1W', 'First Version'),
      makeBook('OL2W', 'Second Book'),
      makeBook('OL1W', 'Duplicate Version'),
      makeBook('OL3W', 'Third Book'),
    ];

    const result = dedupeBooksById(input);

    expect(result.map(b => b.id)).toEqual(['OL1W', 'OL2W', 'OL3W']);
    expect(result[0].title).toBe('First Version');
  });
});

describe('mergeBooksPages', () => {
  it('merges page 2 into page 1 and deduplicates overlapping book IDs', () => {
    const page1: BooksPage = {
      items: [makeBook('OL1W'), makeBook('OL2W'), makeBook('OL3W')],
      totalFound: 10,
      page: 1,
      hasMore: true,
    };

    const page2: BooksPage = {
      // OL2W and OL3W overlap with page 1 (common when remote ranking shifts)
      items: [makeBook('OL2W'), makeBook('OL3W'), makeBook('OL4W'), makeBook('OL5W')],
      totalFound: 10,
      page: 2,
      hasMore: true,
    };

    const merged = mergeBooksPages(page1, page2);

    expect(merged.items.map(b => b.id)).toEqual(['OL1W', 'OL2W', 'OL3W', 'OL4W', 'OL5W']);
    expect(merged.page).toBe(2);
    expect(merged.totalFound).toBe(10);
    expect(merged.hasMore).toBe(true);
  });

  it('replaces existing items when incoming page is 1 (pull-to-refresh reset)', () => {
    const existing: BooksPage = {
      items: [makeBook('OL1W'), makeBook('OL2W'), makeBook('OL3W'), makeBook('OL4W')],
      totalFound: 40,
      page: 2,
      hasMore: true,
    };

    const refreshedPage1: BooksPage = {
      items: [makeBook('OL10W'), makeBook('OL11W'), makeBook('OL10W')],
      totalFound: 40,
      page: 1,
      hasMore: true,
    };

    const merged = mergeBooksPages(existing, refreshedPage1);

    expect(merged.items.map(b => b.id)).toEqual(['OL10W', 'OL11W']);
    expect(merged.page).toBe(1);
    expect(merged.hasMore).toBe(true);
  });

  it('sets hasMore to false once unique loaded count reaches totalFound or incoming page is empty', () => {
    const page1: BooksPage = {
      items: [makeBook('OL1W'), makeBook('OL2W')],
      totalFound: 4,
      page: 1,
      hasMore: true,
    };

    const finalPage: BooksPage = {
      items: [makeBook('OL3W'), makeBook('OL4W')],
      totalFound: 4,
      page: 2,
      hasMore: false,
    };

    const mergedAtEnd = mergeBooksPages(page1, finalPage);
    expect(mergedAtEnd.items).toHaveLength(4);
    expect(mergedAtEnd.hasMore).toBe(false);

    const emptyNextPage: BooksPage = {
      items: [],
      totalFound: 100,
      page: 3,
      hasMore: false,
    };

    const mergedEmpty = mergeBooksPages(page1, emptyNextPage);
    expect(mergedEmpty.items.map(b => b.id)).toEqual(['OL1W', 'OL2W']);
    expect(mergedEmpty.hasMore).toBe(false);
  });
});
