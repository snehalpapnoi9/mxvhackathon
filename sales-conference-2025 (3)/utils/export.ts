import { ProcessedFeedback } from '../components/dashboard/FeedbackSummary';

export const downloadFeedbackAsCSV = (data: ProcessedFeedback | null) => {
    if (!data) return;

    let csvContent = "data:text/csv;charset=utf-8,";
    
    csvContent += "Conference Feedback Summary\r\n";
    csvContent += `Generated On,${new Date().toLocaleString()}\r\n`;
    csvContent += "\r\n";
    
    // Header
    csvContent += "Category,Metric,Value\r\n";
    
    // Overall Stats
    csvContent += `Overall,Total Feedback Entries,${data.totalFeedback}\r\n`;
    csvContent += `Overall,Average Rating,${data.overallAverage.toFixed(2)}\r\n`;
    csvContent += "\r\n";

    // Themes
    csvContent += "Category,Theme,Frequency\r\n";
    if(data.positiveThemes.length > 0){
        data.positiveThemes.forEach(t => {
            csvContent += `Positive Theme,"${t.theme.replace(/"/g, '""')}",${t.count}\r\n`;
        });
    } else {
        csvContent += `Positive Theme,No themes identified,\r\n`;
    }

     if(data.negativeThemes.length > 0){
        data.negativeThemes.forEach(t => {
            csvContent += `Improvement Area,"${t.theme.replace(/"/g, '""')}",${t.count}\r\n`;
        });
    } else {
         csvContent += `Improvement Area,No themes identified,\r\n`;
    }
    csvContent += "\r\n";
    
    // Session Ratings
    csvContent += "Category,Session,Average Rating\r\n";
    data.sessionAverages.forEach(s => {
        csvContent += `Session Rating,"${s.name.replace(/"/g, '""')}",${s.averageRating.toFixed(2)}\r\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "conference_feedback_summary.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};