<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\Exportable;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithStrictNullComparison;

class ExcelExport implements FromCollection, WithHeadings, ShouldAutoSize, WithStrictNullComparison
{
    use Exportable;
    private $data;
    private $headings;

    public function __construct($data)
    {
        $this->data = $data['data'];
        $this->headings = $data['headings'];
    }

    public function collection()
    {
        return collect($this->data);
    }

    public function headings(): array
    {
        return $this->headings;
    }
}
