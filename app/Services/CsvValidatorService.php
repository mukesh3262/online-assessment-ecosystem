<?php

declare(strict_types=1);

namespace App\Services;

use Exception;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class CsvValidatorService
{
    /**
     * Expected column headers for question CSV
     */
    private const EXPECTED_HEADERS = [
        'Type',
        'Tags',
        'Subject',
        'Question',
        'Solution',
        'Option 1',
        'Option 2',
        'Option 3',
        'Option 4',
        'Option 5',
        'Option Is Correct',
        'Answer',
        'Answer Case Sensitive',
        'Answer Alternative'
    ];

    /**
     * Valid question types
     */
    private const VALID_QUESTION_TYPES = ['mcq', 'blanks'];

    /**
     * Maximum file size in bytes (10MB)
     */
    private const MAX_FILE_SIZE = 10485760;

    /**
     * Maximum preview rows
     */
    private const PREVIEW_ROWS = 10;

    /**
     * Validate CSV file before processing
     */
    public function validateCsvFile($file): array
    {
        try {
            Log::info('Starting CSV validation', [
                'file_name' => $file->getClientOriginalName(),
                'file_size' => $file->getSize(),
                'mime_type' => $file->getMimeType()
            ]);

            $validationResult = [
                'is_valid' => true,
                'errors' => [],
                'warnings' => [],
                'info' => [],
                'preview' => [],
                'statistics' => [
                    'total_rows' => 0,
                    'valid_rows' => 0,
                    'mcq_count' => 0,
                    'blanks_count' => 0,
                    'has_images' => false,
                    'encoding' => 'UTF-8',
                    'file_size' => $file->getSize(),
                    'estimated_processing_time' => 0
                ]
            ];

            // Validate file size
            if ($file->getSize() > self::MAX_FILE_SIZE) {
                $validationResult['errors'][] = [
                    'type' => 'file_size',
                    'message' => sprintf('File size exceeds maximum limit of %dMB', self::MAX_FILE_SIZE / 1048576)
                ];
                $validationResult['is_valid'] = false;
                return $validationResult;
            }

            // Get file content and detect encoding
            $content = file_get_contents($file->getRealPath());
            $encoding = $this->detectEncoding($content);
            $validationResult['statistics']['encoding'] = $encoding;

            // Convert to UTF-8 if needed
            if ($encoding !== 'UTF-8') {
                $content = $this->convertToUtf8($content, $encoding);
                $validationResult['warnings'][] = [
                    'type' => 'encoding',
                    'message' => "File encoding detected as {$encoding}, converted to UTF-8"
                ];
            }

            // Remove BOM if present
            $content = $this->removeBom($content);

            // Parse CSV content
            $rows = $this->parseCsvContent($content);
            
            if (empty($rows)) {
                $validationResult['errors'][] = [
                    'type' => 'empty_file',
                    'message' => 'CSV file is empty or could not be parsed'
                ];
                $validationResult['is_valid'] = false;
                return $validationResult;
            }

            // Validate headers
            $headers = array_shift($rows);
            $headerValidation = $this->validateHeaders($headers);
            
            if (!$headerValidation['is_valid']) {
                $validationResult['errors'] = array_merge($validationResult['errors'], $headerValidation['errors']);
                $validationResult['is_valid'] = false;
            }

            if (!empty($headerValidation['warnings'])) {
                $validationResult['warnings'] = array_merge($validationResult['warnings'], $headerValidation['warnings']);
            }

            // Process data rows
            $validationResult['statistics']['total_rows'] = count($rows);
            $rowErrors = [];
            $previewRows = [];
            
            foreach ($rows as $index => $row) {
                $rowNumber = $index + 2; // Account for header row
                
                // Validate row structure
                $rowValidation = $this->validateRow($row, $rowNumber, $headers);
                
                if (!$rowValidation['is_valid']) {
                    $rowErrors = array_merge($rowErrors, $rowValidation['errors']);
                } else {
                    $validationResult['statistics']['valid_rows']++;
                    
                    // Count question types
                    $type = strtolower(trim($row[0] ?? ''));
                    if ($type === 'mcq') {
                        $validationResult['statistics']['mcq_count']++;
                    } elseif ($type === 'blanks') {
                        $validationResult['statistics']['blanks_count']++;
                    }
                    
                    // Check for images
                    if ($this->containsImages($row)) {
                        $validationResult['statistics']['has_images'] = true;
                    }
                }
                
                // Add to preview if within limit
                if ($index < self::PREVIEW_ROWS) {
                    $previewRows[] = $this->prepareRowForPreview($row, $headers);
                }
                
                // Limit error reporting to first 10 errors
                if (count($rowErrors) >= 10) {
                    $rowErrors[] = [
                        'type' => 'error_limit',
                        'message' => 'Additional errors exist beyond the first 10 rows'
                    ];
                    break;
                }
            }
            
            // Add row errors to result
            if (!empty($rowErrors)) {
                $validationResult['errors'] = array_merge($validationResult['errors'], $rowErrors);
                $validationResult['is_valid'] = false;
            }
            
            // Set preview
            $validationResult['preview'] = [
                'headers' => $headers,
                'rows' => $previewRows
            ];
            
            // Calculate estimated processing time (rough estimate)
            $validationResult['statistics']['estimated_processing_time'] = 
                ceil($validationResult['statistics']['total_rows'] / 100); // seconds
            
            // Add info messages
            if ($validationResult['is_valid']) {
                $validationResult['info'][] = [
                    'type' => 'success',
                    'message' => sprintf(
                        'CSV file is valid with %d questions (%d MCQ, %d Fill-in-the-blank)',
                        $validationResult['statistics']['valid_rows'],
                        $validationResult['statistics']['mcq_count'],
                        $validationResult['statistics']['blanks_count']
                    )
                ];
            }
            
            Log::info('CSV validation completed', [
                'is_valid' => $validationResult['is_valid'],
                'total_rows' => $validationResult['statistics']['total_rows'],
                'valid_rows' => $validationResult['statistics']['valid_rows'],
                'error_count' => count($validationResult['errors']),
                'warning_count' => count($validationResult['warnings'])
            ]);
            
            return $validationResult;
            
        } catch (Exception $e) {
            Log::error('CSV validation failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return [
                'is_valid' => false,
                'errors' => [[
                    'type' => 'system_error',
                    'message' => 'Failed to validate CSV file: ' . $e->getMessage()
                ]],
                'warnings' => [],
                'info' => [],
                'preview' => [],
                'statistics' => []
            ];
        }
    }

    /**
     * Detect file encoding
     */
    private function detectEncoding(string $content): string
    {
        // Try to detect encoding
        $encodings = ['UTF-8', 'ISO-8859-1', 'Windows-1252', 'ASCII'];
        
        foreach ($encodings as $encoding) {
            if (mb_check_encoding($content, $encoding)) {
                return $encoding;
            }
        }
        
        // Fallback to mb_detect_encoding
        $detected = mb_detect_encoding($content, $encodings, true);
        
        return $detected ?: 'UTF-8';
    }

    /**
     * Convert content to UTF-8
     */
    private function convertToUtf8(string $content, string $fromEncoding): string
    {
        if ($fromEncoding === 'UTF-8') {
            return $content;
        }
        
        $converted = mb_convert_encoding($content, 'UTF-8', $fromEncoding);
        
        if ($converted === false) {
            throw new Exception("Failed to convert encoding from {$fromEncoding} to UTF-8");
        }
        
        return $converted;
    }

    /**
     * Remove BOM from content
     */
    private function removeBom(string $content): string
    {
        // Remove UTF-8 BOM
        $bom = pack('H*', 'EFBBBF');
        $content = preg_replace("/^{$bom}/", '', $content);
        
        // Remove other BOMs
        $content = ltrim($content, "\xEF\xBB\xBF"); // UTF-8
        $content = ltrim($content, "\xFF\xFE");     // UTF-16 LE
        $content = ltrim($content, "\xFE\xFF");     // UTF-16 BE
        
        return $content;
    }

    /**
     * Parse CSV content into array
     */
    private function parseCsvContent(string $content): array
    {
        $rows = [];
        $lines = str_getcsv($content, "\n");
        
        foreach ($lines as $line) {
            if (trim($line) === '') {
                continue;
            }
            
            $row = str_getcsv($line, ',', '"', '\\');
            
            // Trim whitespace from each cell
            $row = array_map('trim', $row);
            
            $rows[] = $row;
        }
        
        return $rows;
    }

    /**
     * Validate CSV headers
     */
    private function validateHeaders(array $headers): array
    {
        $result = [
            'is_valid' => true,
            'errors' => [],
            'warnings' => []
        ];
        
        // Remove any extra whitespace
        $headers = array_map('trim', $headers);
        
        // Check if all expected headers are present
        $missingHeaders = array_diff(self::EXPECTED_HEADERS, $headers);
        if (!empty($missingHeaders)) {
            $result['errors'][] = [
                'type' => 'missing_headers',
                'message' => 'Missing required headers: ' . implode(', ', $missingHeaders),
                'details' => [
                    'expected' => self::EXPECTED_HEADERS,
                    'found' => $headers,
                    'missing' => array_values($missingHeaders)
                ]
            ];
            $result['is_valid'] = false;
        }
        
        // Check for extra headers
        $extraHeaders = array_diff($headers, self::EXPECTED_HEADERS);
        if (!empty($extraHeaders)) {
            $result['warnings'][] = [
                'type' => 'extra_headers',
                'message' => 'Extra headers found that will be ignored: ' . implode(', ', $extraHeaders)
            ];
        }
        
        // Check header order
        $headerOrder = array_slice($headers, 0, count(self::EXPECTED_HEADERS));
        if ($headerOrder !== self::EXPECTED_HEADERS && $result['is_valid']) {
            $result['warnings'][] = [
                'type' => 'header_order',
                'message' => 'Headers are not in the expected order. This may cause mapping issues.'
            ];
        }
        
        return $result;
    }

    /**
     * Validate individual row
     */
    private function validateRow(array $row, int $rowNumber, array $headers): array
    {
        $errors = [];
        
        // Check column count
        if (count($row) < count(self::EXPECTED_HEADERS)) {
            return [
                'is_valid' => false,
                'errors' => [[
                    'type' => 'column_count',
                    'row' => $rowNumber,
                    'message' => sprintf(
                        'Row %d has %d columns, expected %d',
                        $rowNumber,
                        count($row),
                        count(self::EXPECTED_HEADERS)
                    )
                ]]
            ];
        }
        
        // Get row data with proper mapping
        $rowData = $this->mapRowToHeaders($row, $headers);
        
        // Validate question type
        $type = strtolower(trim($rowData['Type'] ?? ''));
        if (!in_array($type, self::VALID_QUESTION_TYPES)) {
            $errors[] = [
                'type' => 'invalid_question_type',
                'row' => $rowNumber,
                'message' => sprintf(
                    'Row %d has invalid question type "%s". Must be "mcq" or "blanks"',
                    $rowNumber,
                    $type
                )
            ];
        }
        
        // Validate required fields
        if (empty($rowData['Question'])) {
            $errors[] = [
                'type' => 'missing_question',
                'row' => $rowNumber,
                'message' => sprintf('Row %d is missing question text', $rowNumber)
            ];
        }
        
        if (empty($rowData['Subject'])) {
            $errors[] = [
                'type' => 'missing_subject',
                'row' => $rowNumber,
                'message' => sprintf('Row %d is missing subject', $rowNumber)
            ];
        }
        
        // Type-specific validation
        if ($type === 'mcq') {
            // Check for at least 2 options
            $optionCount = 0;
            for ($i = 1; $i <= 5; $i++) {
                if (!empty($rowData["Option {$i}"])) {
                    $optionCount++;
                }
            }
            
            if ($optionCount < 2) {
                $errors[] = [
                    'type' => 'insufficient_options',
                    'row' => $rowNumber,
                    'message' => sprintf('Row %d MCQ must have at least 2 options', $rowNumber)
                ];
            }
            
            // Check for correct answer designation
            if (empty($rowData['Option Is Correct'])) {
                $errors[] = [
                    'type' => 'missing_correct_answer',
                    'row' => $rowNumber,
                    'message' => sprintf('Row %d MCQ must specify correct option(s)', $rowNumber)
                ];
            }
        } elseif ($type === 'blanks') {
            // Check for answer
            if (empty($rowData['Answer'])) {
                $errors[] = [
                    'type' => 'missing_answer',
                    'row' => $rowNumber,
                    'message' => sprintf('Row %d fill-in-the-blank must have an answer', $rowNumber)
                ];
            }
        }
        
        // Check for double quotes
        foreach ($rowData as $key => $value) {
            if (strpos($value, '"') !== false) {
                $errors[] = [
                    'type' => 'invalid_character',
                    'row' => $rowNumber,
                    'message' => sprintf(
                        'Row %d column "%s" contains double quotes which are not allowed',
                        $rowNumber,
                        $key
                    )
                ];
                break; // Only report once per row
            }
        }
        
        return [
            'is_valid' => empty($errors),
            'errors' => $errors
        ];
    }

    /**
     * Map row data to headers
     */
    private function mapRowToHeaders(array $row, array $headers): array
    {
        $mapped = [];
        
        foreach (self::EXPECTED_HEADERS as $index => $expectedHeader) {
            $headerIndex = array_search($expectedHeader, $headers);
            
            if ($headerIndex !== false && isset($row[$headerIndex])) {
                $mapped[$expectedHeader] = $row[$headerIndex];
            } else {
                $mapped[$expectedHeader] = '';
            }
        }
        
        return $mapped;
    }

    /**
     * Check if row contains images
     */
    private function containsImages(array $row): bool
    {
        $imagePatterns = [
            '/\.(jpg|jpeg|png|gif|webp|svg)$/i',
            '/^data:image\//i',
            '/cloudinary\.com/i',
            '/imgur\.com/i'
        ];
        
        foreach ($row as $cell) {
            foreach ($imagePatterns as $pattern) {
                if (preg_match($pattern, $cell)) {
                    return true;
                }
            }
        }
        
        return false;
    }

    /**
     * Prepare row for preview display
     */
    private function prepareRowForPreview(array $row, array $headers): array
    {
        $preview = $this->mapRowToHeaders($row, $headers);
        
        // Truncate long content for preview
        foreach ($preview as $key => $value) {
            if (strlen($value) > 100) {
                $preview[$key] = substr($value, 0, 100) . '...';
            }
        }
        
        return $preview;
    }

    /**
     * Fix common CSV issues
     */
    public function fixCommonIssues(string $content): string
    {
        try {
            // Remove BOM
            $content = $this->removeBom($content);
            
            // Convert to UTF-8
            $encoding = $this->detectEncoding($content);
            if ($encoding !== 'UTF-8') {
                $content = $this->convertToUtf8($content, $encoding);
            }
            
            // Replace smart quotes with regular quotes
            $content = str_replace([
                chr(0xE2) . chr(0x80) . chr(0x9C), // "
                chr(0xE2) . chr(0x80) . chr(0x9D), // "
                chr(0xE2) . chr(0x80) . chr(0x98), // '
                chr(0xE2) . chr(0x80) . chr(0x99)  // '
            ], ['"', '"', "'", "'"], $content);
            
            // Fix line endings
            $content = str_replace(["\r\n", "\r"], "\n", $content);
            
            // Remove trailing whitespace from lines
            $lines = explode("\n", $content);
            $lines = array_map('rtrim', $lines);
            $content = implode("\n", $lines);
            
            return $content;
            
        } catch (Exception $e) {
            Log::error('Failed to fix CSV issues', [
                'error' => $e->getMessage()
            ]);
            
            return $content;
        }
    }
}