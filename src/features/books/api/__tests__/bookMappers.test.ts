import {
  extractAuthorKeys,
  extractTextField,
  extractWorkId,
  getCoverImageUrl,
  mapSearchDocToBook,
  mapWorkResponseToBookDetails,
} from '../bookMappers';

describe('bookMappers', () => {
  describe('extractWorkId', () => {
    it('strips the /works/ prefix and surrounding slashes/whitespace', () => {
      expect(extractWorkId('/works/OL45883W')).toBe('OL45883W');
      expect(extractWorkId('  /works/OL82563W/  ')).toBe('OL82563W');
      expect(extractWorkId('OL12345W')).toBe('OL12345W');
    });
  });

  describe('getCoverImageUrl', () => {
    it('returns formatted Open Library cover URL for valid positive IDs', () => {
      expect(getCoverImageUrl(8739161)).toBe(
        'https://covers.openlibrary.org/b/id/8739161-M.jpg',
      );
      expect(getCoverImageUrl(8739161, 'L')).toBe(
        'https://covers.openlibrary.org/b/id/8739161-L.jpg',
      );
    });

    it('returns null for missing, zero, or negative sentinel cover IDs (-1)', () => {
      expect(getCoverImageUrl(undefined)).toBeNull();
      expect(getCoverImageUrl(null)).toBeNull();
      expect(getCoverImageUrl(0)).toBeNull();
      expect(getCoverImageUrl(-1)).toBeNull();
    });
  });

  describe('extractTextField', () => {
    it('handles plain strings, typed value objects, and empty values', () => {
      expect(extractTextField('A classic tale.')).toBe('A classic tale.');
      expect(extractTextField({ type: '/type/text', value: '  Wrapped description  ' })).toBe(
        'Wrapped description',
      );
      expect(extractTextField('   ')).toBeNull();
      expect(extractTextField(undefined)).toBeNull();
    });
  });

  describe('mapSearchDocToBook', () => {
    it('maps a raw Open Library search doc into a clean Book with stripped ID', () => {
      const book = mapSearchDocToBook({
        key: '/works/OL45883W',
        title: 'Fantastic Mr. Fox',
        author_name: ['Roald Dahl'],
        first_publish_year: 1970,
        cover_i: 8739161,
      });

      expect(book).toEqual({
        id: 'OL45883W',
        title: 'Fantastic Mr. Fox',
        author: 'Roald Dahl',
        authors: ['Roald Dahl'],
        firstPublishYear: 1970,
        coverId: 8739161,
        coverUrl: 'https://covers.openlibrary.org/b/id/8739161-M.jpg',
      });
    });

    it('applies safe fallbacks when optional fields are missing', () => {
      const book = mapSearchDocToBook({
        key: '/works/OL999W',
      });

      expect(book).toEqual({
        id: 'OL999W',
        title: 'Untitled Book',
        author: 'Unknown Author',
        authors: [],
        firstPublishYear: null,
        coverId: null,
        coverUrl: null,
      });
    });
  });

  describe('mapWorkResponseToBookDetails & extractAuthorKeys', () => {
    it('extracts valid author keys, skips -1 covers, and caps subjects to 8', () => {
      const rawWork = {
        key: '/works/OL45883W',
        title: 'Fantastic Mr. Fox',
        description: { type: '/type/text', value: 'Three farmers meet their match.' },
        covers: [-1, 8739161, 9999999],
        first_publish_date: '1970',
        subjects: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9', 'S10'],
        authors: [
          { author: { key: '/authors/OL34184A' } },
          { author: { key: '/invalid/123' } },
        ],
      };

      expect(extractAuthorKeys(rawWork)).toEqual(['/authors/OL34184A']);

      const details = mapWorkResponseToBookDetails(rawWork, ['Roald Dahl']);
      expect(details.id).toBe('OL45883W');
      expect(details.author).toBe('Roald Dahl');
      expect(details.coverId).toBe(8739161);
      expect(details.coverUrl).toBe('https://covers.openlibrary.org/b/id/8739161-M.jpg');
      expect(details.description).toBe('Three farmers meet their match.');
      expect(details.subjects).toHaveLength(8);
    });
  });
});
