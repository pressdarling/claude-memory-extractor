// ABOUTME: Generate embeddings for text using a simple hash-based approach
// ABOUTME: Converts text to vector representations for semantic search
// NOTE: This is a simplified implementation for testing. In production,
// consider using a proper embedding model like transformers.js or OpenAI embeddings.

export class EmbeddingGenerator {
  private readonly embeddingDimension: number = 384;

  // Dimension allocation constants
  private readonly CHAR_FEATURES_DIM = 128;
  private readonly WORD_FEATURES_DIM = 128;
  private readonly NGRAM_FEATURES_DIM = 64;
  private readonly METADATA_FEATURES_DIM = 64;

  // Feature offset constants
  private readonly CHAR_FEATURES_OFFSET = 0;
  private readonly WORD_FEATURES_OFFSET = this.CHAR_FEATURES_DIM;
  private readonly NGRAM_FEATURES_OFFSET = this.WORD_FEATURES_OFFSET + this.WORD_FEATURES_DIM;
  private readonly METADATA_FEATURES_OFFSET = this.NGRAM_FEATURES_OFFSET + this.NGRAM_FEATURES_DIM;

  // Normalization constants
  private readonly MAX_TEXT_LENGTH_NORMALIZATION = 1000;
  private readonly MAX_WORD_COUNT_NORMALIZATION = 100;
  private readonly AVG_WORD_LENGTH_DIVISOR = 20;
  private readonly NGRAM_WEIGHT = 0.1;
  private readonly MAX_SENTENCE_FEATURES = 60;

  constructor() {
    // Validate that dimension allocations match the total embedding dimension
    const totalDimensions = this.CHAR_FEATURES_DIM + this.WORD_FEATURES_DIM + 
                           this.NGRAM_FEATURES_DIM + this.METADATA_FEATURES_DIM;
    if (totalDimensions !== this.embeddingDimension) {
      throw new Error(
        `Dimension mismatch: allocated ${totalDimensions} but embeddingDimension is ${this.embeddingDimension}`
      );
    }
  }

  /**
   * Generate a deterministic embedding vector for the given text.
   * Uses a combination of character-based hashing and word frequency analysis.
   *
   * @param text - The text to generate an embedding for
   * @returns A normalized embedding vector of length 384
   */
  generate(text: string): number[] {
    if (!text || text.trim().length === 0) {
      // Return zero vector for empty text
      return new Array(this.embeddingDimension).fill(0);
    }

    const embedding = new Array(this.embeddingDimension).fill(0);
    const normalizedText = text.toLowerCase().trim();

    // Split into words for semantic features
    const words = normalizedText.split(/\s+/);
    const wordSet = new Set(words);

    // Generate embedding using multiple strategies for better distribution

    // 1. Character-level features (first CHAR_FEATURES_DIM dimensions)
    for (let i = 0; i < this.CHAR_FEATURES_DIM; i++) {
      const charIndex = i % normalizedText.length;
      const char = normalizedText.charCodeAt(charIndex);
      const hash = this.simpleHash(char.toString() + i.toString());
      embedding[this.CHAR_FEATURES_OFFSET + i] = this.normalizeValue(hash);
    }

    // 2. Word-level features (next WORD_FEATURES_DIM dimensions)
    words.forEach((word) => {
      const dimension = this.WORD_FEATURES_OFFSET + (this.simpleHash(word) % this.WORD_FEATURES_DIM);
      const weight = 1.0 / Math.sqrt(words.length); // TF-IDF-like weighting
      embedding[dimension] += weight;
    });

    // 3. N-gram features (next NGRAM_FEATURES_DIM dimensions)
    for (let i = 0; i < normalizedText.length - 2; i++) {
      const trigram = normalizedText.substring(i, i + 3);
      const dimension = this.NGRAM_FEATURES_OFFSET + (this.simpleHash(trigram) % this.NGRAM_FEATURES_DIM);
      embedding[dimension] += this.NGRAM_WEIGHT;
    }

    // 4. Metadata features (final METADATA_FEATURES_DIM dimensions)
    const textLength = Math.min(normalizedText.length / this.MAX_TEXT_LENGTH_NORMALIZATION, 1.0); // Normalized length
    const wordCount = Math.min(words.length / this.MAX_WORD_COUNT_NORMALIZATION, 1.0); // Normalized word count
    const uniqueWordRatio = wordSet.size / Math.max(words.length, 1);
    const avgWordLength = words.reduce((sum, w) => sum + w.length, 0) / Math.max(words.length, 1) / this.AVG_WORD_LENGTH_DIVISOR;

    embedding[this.METADATA_FEATURES_OFFSET] = textLength;
    embedding[this.METADATA_FEATURES_OFFSET + 1] = wordCount;
    embedding[this.METADATA_FEATURES_OFFSET + 2] = uniqueWordRatio;
    embedding[this.METADATA_FEATURES_OFFSET + 3] = avgWordLength;

    // Fill remaining dimensions with sentence-level features
    // Note: 4 basic metadata + 60 sentence features = 64 total METADATA_FEATURES_DIM
    const sentences = normalizedText.split(/[.!?]+/).filter(s => s.trim());
    for (let i = 0; i < Math.min(sentences.length, this.MAX_SENTENCE_FEATURES); i++) {
      const sentenceHash = this.simpleHash(sentences[i]);
      embedding[this.METADATA_FEATURES_OFFSET + 4 + i] = this.normalizeValue(sentenceHash);
    }

    // Normalize the entire vector to unit length
    return this.normalizeVector(embedding);
  }

  /**
   * Generate embeddings for multiple texts in batch
   * @param texts - Array of texts to generate embeddings for
   * @returns Array of embedding vectors
   */
  generateBatch(texts: string[]): number[][] {
    return texts.map((text, index) => {
      try {
        return this.generate(text);
      } catch (error) {
        // TODO: replace with the project's logger
        // logger.warn({ err: error, index }, 'Embedding generation failed; returning zero vector');
        return new Array(this.embeddingDimension).fill(0);
      }
    });
  }

  /**
   * Calculate cosine similarity between two embedding vectors
   * @param a - First embedding vector
   * @param b - Second embedding vector
   * @returns Similarity score between -1 and 1
   */
  cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) {
      throw new Error('Vectors must have the same dimension');
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }

    const denominator = Math.sqrt(normA) * Math.sqrt(normB);
    return denominator === 0 ? 0 : dotProduct / denominator;
  }

  /**
   * Simple deterministic hash function
   * @param str - String to hash
   * @returns Hash value
   */
  private simpleHash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash |= 0; // Convert to 32-bit integer
    }
    return Math.abs(hash);
  }

  /**
   * Normalize a value to the range [0, 1].
   * @param value - Value to normalize
   * @returns Normalized value
   */
  private normalizeValue(value: number): number {
    // This provides a more uniform distribution than the previous sin-based function.
    return (value % 1001) / 1000;
  }

  /**
   * Normalize a vector to unit length (L2 normalization)
   * @param vector - Vector to normalize
   * @returns Normalized vector
   */
  private normalizeVector(vector: number[]): number[] {
    const magnitude = Math.sqrt(
      vector.reduce((sum, val) => sum + val * val, 0)
    );

    if (magnitude === 0) {
      return vector;
    }

    return vector.map(val => val / magnitude);
  }
}
