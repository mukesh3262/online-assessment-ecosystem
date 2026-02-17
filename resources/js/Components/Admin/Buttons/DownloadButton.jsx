import { errorAlert } from '@/helpers/sweet-alert';
import { useState } from 'react';
import PrimaryButton from './PrimaryButton';

export default function DownloadButton({
    className = '',
    routeUrl,
    fileName = '',
    children,
    ...props
}) {
    const [isDownloading, setIsDownloading] = useState(false);

    const handleDownload = async (e) => {
        e.preventDefault();
        setIsDownloading(true);
        try {
            const response = await axios({
                url: `${routeUrl}?t=${new Date().getTime()}`,
                method: 'GET',
                responseType: 'blob', // Important for file downloads
            }).catch((error) => {
                throw (
                    error?.response?.data?.error ||
                    'Failed to download file. Please try again.'
                );
            });

            // Create a blob link to download
            const blob = new Blob([response.data], {
                type: response.headers['content-type'],
            });
            const downloadUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');

            // Set the file name based on content-disposition if available
            const contentDisposition = response.headers['content-disposition'];
            const downloadName =
                fileName ||
                (contentDisposition
                    ? contentDisposition.split('filename=')[1].replace(/"/g, '')
                    : `questions-sample-csv.csv`);

            link.href = downloadUrl;
            link.download = downloadName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            errorAlert(error || 'Failed to download file. Please try again.');
        } finally {
            setIsDownloading(false);
        }
    };
    return (
        <PrimaryButton
            {...props}
            className={
                `btn btn-primary ${isDownloading && 'opacity-25'} ` + className
            }
            onClick={handleDownload}
            disabled={isDownloading}
        >
            {children}
        </PrimaryButton>
    );
}
