<?php

namespace Tests\Unit;

use App\Services\CsvValidatorService;
use Illuminate\Http\UploadedFile;
use Tests\TestCase;

class CsvValidatorServiceTest extends TestCase
{
    protected CsvValidatorService $validator;

    protected function setUp(): void
    {
        parent::setUp();
        $this->validator = new CsvValidatorService();
    }

    public function test_validates_correct_csv_file()
    {
        $csvContent = "Type,Tags,Subject,Question,Solution,Option 1,Option 2,Option 3,Option 4,Option 5,Option Is Correct,Answer,Answer Case Sensitive,Answer Alternative\n";
        $csvContent .= "mcq,\"Physics, 11th\",Physics,What is the unit of power?,Solution text,Newton,Joule,Watt,Pascal,,3,,,\n";
        $csvContent .= "blanks,\"Chemistry, 12th\",Chemistry,The chemical formula of water is _______.,Water is H2O,,,,,,,H2O,Yes,h2o";

        $file = UploadedFile::fake()->createWithContent('test.csv', $csvContent);
        
        $result = $this->validator->validateCsvFile($file);

        $this->assertTrue($result['is_valid']);
        $this->assertEmpty($result['errors']);
        $this->assertEquals(2, $result['statistics']['total_rows']);
        $this->assertEquals(2, $result['statistics']['valid_rows']);
        $this->assertEquals(1, $result['statistics']['mcq_count']);
        $this->assertEquals(1, $result['statistics']['blanks_count']);
    }

    public function test_detects_invalid_question_type()
    {
        $csvContent = "Type,Tags,Subject,Question,Solution,Option 1,Option 2,Option 3,Option 4,Option 5,Option Is Correct,Answer,Answer Case Sensitive,Answer Alternative\n";
        $csvContent .= "invalid_type,\"Physics, 11th\",Physics,What is the unit of power?,Solution text,Newton,Joule,Watt,Pascal,,3,,,";

        $file = UploadedFile::fake()->createWithContent('test.csv', $csvContent);
        
        $result = $this->validator->validateCsvFile($file);

        $this->assertFalse($result['is_valid']);
        $this->assertNotEmpty($result['errors']);
        $this->assertStringContainsString('invalid question type', $result['errors'][0]['message']);
    }

    public function test_detects_missing_headers()
    {
        $csvContent = "Type,Subject,Question\n";
        $csvContent .= "mcq,Physics,What is the unit of power?";

        $file = UploadedFile::fake()->createWithContent('test.csv', $csvContent);
        
        $result = $this->validator->validateCsvFile($file);

        $this->assertFalse($result['is_valid']);
        $this->assertNotEmpty($result['errors']);
        $this->assertStringContainsString('Missing required headers', $result['errors'][0]['message']);
    }

    public function test_detects_empty_required_fields()
    {
        $csvContent = "Type,Tags,Subject,Question,Solution,Option 1,Option 2,Option 3,Option 4,Option 5,Option Is Correct,Answer,Answer Case Sensitive,Answer Alternative\n";
        $csvContent .= "mcq,\"Physics, 11th\",,What is the unit of power?,Solution text,Newton,Joule,Watt,Pascal,,3,,,";

        $file = UploadedFile::fake()->createWithContent('test.csv', $csvContent);
        
        $result = $this->validator->validateCsvFile($file);

        $this->assertFalse($result['is_valid']);
        $this->assertNotEmpty($result['errors']);
        $this->assertStringContainsString('missing subject', $result['errors'][0]['message']);
    }

    public function test_detects_double_quotes_in_content()
    {
        $csvContent = "Type,Tags,Subject,Question,Solution,Option 1,Option 2,Option 3,Option 4,Option 5,Option Is Correct,Answer,Answer Case Sensitive,Answer Alternative\n";
        $csvContent .= "mcq,\"Physics, 11th\",Physics,\"Question with \"quotes\"\",Solution text,Newton,Joule,Watt,Pascal,,3,,,";

        $file = UploadedFile::fake()->createWithContent('test.csv', $csvContent);
        
        $result = $this->validator->validateCsvFile($file);

        $this->assertFalse($result['is_valid']);
        $this->assertNotEmpty($result['errors']);
        $this->assertStringContainsString('double quotes', $result['errors'][0]['message']);
    }

    public function test_validates_mcq_with_insufficient_options()
    {
        $csvContent = "Type,Tags,Subject,Question,Solution,Option 1,Option 2,Option 3,Option 4,Option 5,Option Is Correct,Answer,Answer Case Sensitive,Answer Alternative\n";
        $csvContent .= "mcq,\"Physics, 11th\",Physics,What is the unit of power?,Solution text,Newton,,,,,1,,,";

        $file = UploadedFile::fake()->createWithContent('test.csv', $csvContent);
        
        $result = $this->validator->validateCsvFile($file);

        $this->assertFalse($result['is_valid']);
        $this->assertNotEmpty($result['errors']);
        $this->assertStringContainsString('must have at least 2 options', $result['errors'][0]['message']);
    }

    public function test_validates_blanks_without_answer()
    {
        $csvContent = "Type,Tags,Subject,Question,Solution,Option 1,Option 2,Option 3,Option 4,Option 5,Option Is Correct,Answer,Answer Case Sensitive,Answer Alternative\n";
        $csvContent .= "blanks,\"Physics, 11th\",Physics,The unit of force is _______.,Solution text,,,,,,,No,";

        $file = UploadedFile::fake()->createWithContent('test.csv', $csvContent);
        
        $result = $this->validator->validateCsvFile($file);

        $this->assertFalse($result['is_valid']);
        $this->assertNotEmpty($result['errors']);
        $this->assertStringContainsString('must have an answer', $result['errors'][0]['message']);
    }

    public function test_handles_large_file_size()
    {
        // Create a file larger than 10MB
        $largeContent = str_repeat("a", 11 * 1024 * 1024); // 11MB
        $file = UploadedFile::fake()->createWithContent('large.csv', $largeContent);
        
        $result = $this->validator->validateCsvFile($file);

        $this->assertFalse($result['is_valid']);
        $this->assertNotEmpty($result['errors']);
        $this->assertStringContainsString('File size exceeds', $result['errors'][0]['message']);
    }

    public function test_generates_preview_data()
    {
        $csvContent = "Type,Tags,Subject,Question,Solution,Option 1,Option 2,Option 3,Option 4,Option 5,Option Is Correct,Answer,Answer Case Sensitive,Answer Alternative\n";
        for ($i = 1; $i <= 15; $i++) {
            $csvContent .= "mcq,\"Physics, 11th\",Physics,Question $i?,Solution $i,Option A,Option B,Option C,,,2,,,\n";
        }

        $file = UploadedFile::fake()->createWithContent('test.csv', $csvContent);
        
        $result = $this->validator->validateCsvFile($file);

        $this->assertTrue($result['is_valid']);
        $this->assertArrayHasKey('preview', $result);
        $this->assertCount(10, $result['preview']['rows']); // Should only preview first 10 rows
        $this->assertEquals(15, $result['statistics']['total_rows']);
    }

    public function test_detects_encoding_and_converts_to_utf8()
    {
        // Create a file with ISO-8859-1 encoding
        $isoContent = mb_convert_encoding(
            "Type,Tags,Subject,Question,Solution,Option 1,Option 2,Option 3,Option 4,Option 5,Option Is Correct,Answer,Answer Case Sensitive,Answer Alternative\n" .
            "mcq,\"Physics, 11th\",Physics,Qu�stion with special chars?,Solution,A,B,C,,,1,,,",
            'ISO-8859-1',
            'UTF-8'
        );

        $file = UploadedFile::fake()->createWithContent('test.csv', $isoContent);
        
        $result = $this->validator->validateCsvFile($file);

        // Should have a warning about encoding conversion
        $this->assertNotEmpty($result['warnings']);
        $encodingWarning = array_filter($result['warnings'], function($w) {
            return $w['type'] === 'encoding';
        });
        $this->assertNotEmpty($encodingWarning);
    }
}