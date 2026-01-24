// ABOUTME: Generate embeddings for text using a simple hash-based approach
// ABOUTME: Converts text to vector representations for semantic search
// NOTE: This is a simplified implementation for testing. In production,
// consider using a proper embedding model like transformers.js or OpenAI embeddings.

export class EmbeddingGenerator {
  private readonly embeddingDimension: number = 384;

  /**
   * Generate a deterministic embedding vector for the given text.
   * Uses a combination of character-based hashing and word frequency analysis.
   *
   * @param text - The text to generate an embedding for
   * @returns A normalized embedding vector of length 384
   */
  async generate(text: string): Promise<number[]> {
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

    // 1. Character-level features (first 128 dimensions)
    for (let i = 0; i < 128; i++) {
      const charIndex = i % normalizedText.length;
      const char = normalizedText.charCodeAt(charIndex);
      const hash = this.simpleHash(char.toString() + i.toString());
      embedding[i] = this.normalizeValue(hash);
    }

    // 2. Word-level features (next 128 dimensions)
    words.forEach((word) => {
      const dimension = 128 + (this.simpleHash(word) % 128);
      const weight = 1.0 / Math.sqrt(words.length); // TF-IDF-like weighting
      embedding[dimension] = (embedding[dimension] || 0) + weight;
    });

    // 3. N-gram features (next 64 dimensions)
    for (let i = 0; i < normalizedText.length - 2; i++) {
      const trigram = normalizedText.substring(i, i + 3);
      const dimension = 256 + (this.simpleHash(trigram) % 64);
      embedding[dimension] = (embedding[dimension] || 0) + 0.1;
    }

    // 4. Metadata features (final 64 dimensions)
    const textLength = Math.min(normalizedText.length / 1000, 1.0); // Normalized length
    const wordCount = Math.min(words.length / 100, 1.0); // Normalized word count
    const uniqueWordRatio = wordSet.size / Math.max(words.length, 1);
    const avgWordLength = words.reduce((sum, w) => sum + w.length, 0) / Math.max(words.length, 1) / 20;

    embedding[320] = textLength;
    embedding[321] = wordCount;
    embedding[322] = uniqueWordRatio;
    embedding[323] = avgWordLength;

    // Fill remaining dimensions with sentence-level features
    const sentences = normalizedText.split(/[.!?]+/).filter(s => s.trim());
    for (let i = 0; i < Math.min(sentences.length, 60); i++) {
      const sentenceHash = this.simpleHash(sentences[i]);
      embedding[324 + i] = this.normalizeValue(sentenceHash);
    }

    // Normalize the entire vector to unit length
    return this.normalizeVector(embedding);
  }

  /**
   * Generate embeddings for multiple texts in batch
   * @param texts - Array of texts to generate embeddings for
   * @returns Array of embedding vectors
   */
  async generateBatch(texts: string[]): Promise<number[][]> {
    return Promise.all(texts.map(text => this.generate(text)));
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
