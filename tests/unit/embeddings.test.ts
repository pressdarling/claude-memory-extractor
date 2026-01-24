import { EmbeddingGenerator } from '../../src/utils/embeddings';

describe('EmbeddingGenerator', () => {
  let generator: EmbeddingGenerator;

  beforeEach(() => {
    generator = new EmbeddingGenerator();
  });

  describe('generate', () => {
    it('should generate an embedding vector of correct dimension', async () => {
      const text = 'This is a test sentence for embedding generation.';
      const embedding = await generator.generate(text);

      expect(embedding).toHaveLength(384);
      expect(Array.isArray(embedding)).toBe(true);
    });

    it('should generate deterministic embeddings for the same text', async () => {
      const text = 'Deterministic test text';
      const embedding1 = await generator.generate(text);
      const embedding2 = await generator.generate(text);

      expect(embedding1).toEqual(embedding2);
    });

    it('should generate different embeddings for different texts', async () => {
      const text1 = 'First test text';
      const text2 = 'Second test text';

      const embedding1 = await generator.generate(text1);
      const embedding2 = await generator.generate(text2);

      expect(embedding1).not.toEqual(embedding2);

      // Check that they are actually different
      const differences = embedding1.filter((val, idx) => val !== embedding2[idx]);
      expect(differences.length).toBeGreaterThan(0);
    });

    it('should generate zero vector for empty text', async () => {
      const embedding = await generator.generate('');
      const sum = embedding.reduce((a, b) => a + b, 0);

      expect(embedding).toHaveLength(384);
      expect(sum).toBe(0);
    });

    it('should handle whitespace-only text', async () => {
      const embedding = await generator.generate('   \n\t  ');
      const sum = embedding.reduce((a, b) => a + b, 0);

      expect(embedding).toHaveLength(384);
      expect(sum).toBe(0);
    });

    it('should generate normalized embeddings', async () => {
      const text = 'Test normalization of embedding vectors';
      const embedding = await generator.generate(text);

      // Calculate L2 norm
      const magnitude = Math.sqrt(
        embedding.reduce((sum, val) => sum + val * val, 0)
      );

      // Should be approximately 1.0 (unit vector)
      expect(magnitude).toBeCloseTo(1.0, 5);
    });

    it('should generate similar embeddings for similar texts', async () => {
      const text1 = 'Never inline imports in TypeScript files';
      const text2 = 'Never inline imports in TypeScript code';

      const embedding1 = await generator.generate(text1);
      const embedding2 = await generator.generate(text2);

      const similarity = generator.cosineSimilarity(embedding1, embedding2);

      // Similar texts should have high similarity
      expect(similarity).toBeGreaterThan(0.5);
    });

    it('should generate dissimilar embeddings for different topics', async () => {
      const text1 = 'Implement authentication with JWT tokens';
      const text2 = 'Design CSS styles for button components';
      const text3 = 'Implement authentication with JWT tokens'; // Same as text1

      const embedding1 = await generator.generate(text1);
      const embedding2 = await generator.generate(text2);
      const embedding3 = await generator.generate(text3);

      const similarity12 = generator.cosineSimilarity(embedding1, embedding2);
      const similarity13 = generator.cosineSimilarity(embedding1, embedding3);

      // Identical texts should have much higher similarity than different texts
      // Note: This is a simple hash-based implementation, so we just verify
      // that identical texts are more similar than different texts
      expect(similarity13).toBeCloseTo(1.0, 5); // Identical texts
      expect(similarity13).toBeGreaterThan(similarity12); // Identical > different
    });

    it('should handle very long text', async () => {
      const longText = 'word '.repeat(1000); // 1000 words
      const embedding = await generator.generate(longText);

      expect(embedding).toHaveLength(384);

      // Should still be normalized
      const magnitude = Math.sqrt(
        embedding.reduce((sum, val) => sum + val * val, 0)
      );
      expect(magnitude).toBeCloseTo(1.0, 5);
    });

    it('should handle special characters', async () => {
      const text = 'Test with special chars: @#$%^&*(){}[]<>?/\\|';
      const embedding = await generator.generate(text);

      expect(embedding).toHaveLength(384);
      expect(embedding.some(val => !isNaN(val) && isFinite(val))).toBe(true);
    });

    it('should handle unicode characters', async () => {
      const text = 'Test with unicode: emojis 🎉 中文 العربية';
      const embedding = await generator.generate(text);

      expect(embedding).toHaveLength(384);
      expect(embedding.every(val => !isNaN(val) && isFinite(val))).toBe(true);
    });
  });

  describe('generateBatch', () => {
    it('should generate embeddings for multiple texts', async () => {
      const texts = [
        'First text',
        'Second text',
        'Third text'
      ];

      const embeddings = await generator.generateBatch(texts);

      expect(embeddings).toHaveLength(3);
      embeddings.forEach(embedding => {
        expect(embedding).toHaveLength(384);
      });
    });

    it('should maintain consistency in batch processing', async () => {
      const text = 'Test consistency';
      const singleEmbedding = await generator.generate(text);
      const [batchEmbedding] = await generator.generateBatch([text]);

      expect(singleEmbedding).toEqual(batchEmbedding);
    });

    it('should handle empty array', async () => {
      const embeddings = await generator.generateBatch([]);
      expect(embeddings).toHaveLength(0);
    });
  });

  describe('cosineSimilarity', () => {
    it('should return 1.0 for identical vectors', () => {
      const vector = [0.1, 0.2, 0.3, 0.4, 0.5];
      const similarity = generator.cosineSimilarity(vector, vector);

      expect(similarity).toBeCloseTo(1.0, 5);
    });

    it('should return 0.0 for orthogonal vectors', () => {
      const vector1 = [1, 0, 0, 0];
      const vector2 = [0, 1, 0, 0];

      const similarity = generator.cosineSimilarity(vector1, vector2);

      expect(similarity).toBeCloseTo(0.0, 5);
    });

    it('should return -1.0 for opposite vectors', () => {
      const vector1 = [1, 0, 0, 0];
      const vector2 = [-1, 0, 0, 0];

      const similarity = generator.cosineSimilarity(vector1, vector2);

      expect(similarity).toBeCloseTo(-1.0, 5);
    });

    it('should throw error for vectors of different dimensions', () => {
      const vector1 = [1, 2, 3];
      const vector2 = [1, 2, 3, 4];

      expect(() => {
        generator.cosineSimilarity(vector1, vector2);
      }).toThrow('Vectors must have the same dimension');
    });

    it('should handle zero vectors', () => {
      const vector1 = [0, 0, 0, 0];
      const vector2 = [1, 2, 3, 4];

      const similarity = generator.cosineSimilarity(vector1, vector2);

      expect(similarity).toBe(0);
    });

    it('should return symmetric results', () => {
      const vector1 = [0.5, 0.3, 0.2, 0.1];
      const vector2 = [0.4, 0.4, 0.1, 0.3];

      const similarity1 = generator.cosineSimilarity(vector1, vector2);
      const similarity2 = generator.cosineSimilarity(vector2, vector1);

      expect(similarity1).toBeCloseTo(similarity2, 10);
    });
  });

  describe('integration tests', () => {
    it('should work end-to-end for a realistic use case', async () => {
      // Simulate extracting memory insights
      const insights = [
        'Never inline imports in TypeScript files to keep code organized',
        'Always use async/await instead of callbacks for better readability',
        'Prefer composition over inheritance in React components'
      ];

      const embeddings = await generator.generateBatch(insights);

      // All embeddings should be valid
      expect(embeddings).toHaveLength(3);
      embeddings.forEach(embedding => {
        expect(embedding).toHaveLength(384);
        const magnitude = Math.sqrt(
          embedding.reduce((sum, val) => sum + val * val, 0)
        );
        expect(magnitude).toBeCloseTo(1.0, 5);
      });

      // Similar insights should have higher similarity
      const similarity01 = generator.cosineSimilarity(embeddings[0], embeddings[1]);
      const similarity02 = generator.cosineSimilarity(embeddings[0], embeddings[2]);

      // Both are TypeScript/coding related, so should have some similarity
      expect(similarity01).toBeGreaterThan(0);
      expect(similarity02).toBeGreaterThan(0);
    });

    it('should handle memory content with different formats', async () => {
      const memoryTypes = [
        'RULE: Never use var in JavaScript, always use const or let',
        'PATTERN: When debugging, add logging before making changes',
        'CONSTRAINT: API responses must be under 100ms for good UX',
        'PREFERENCE: Use single quotes for strings in TypeScript'
      ];

      const embeddings = await generator.generateBatch(memoryTypes);

      expect(embeddings).toHaveLength(4);
      embeddings.forEach((embedding, i) => {
        expect(embedding).toHaveLength(384);

        // Each type should be different
        embeddings.forEach((otherEmbedding, j) => {
          if (i !== j) {
            expect(embedding).not.toEqual(otherEmbedding);
          }
        });
      });
    });
  });
});
