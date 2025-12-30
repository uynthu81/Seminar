const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export const aiApi = {
    // Predict from text
    async predictText(text) {
        try {
            const response = await fetch(`${API_BASE_URL}/api/predict/text`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ text }),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Error predicting text:', error);
            throw error;
        }
    },

    // Predict from file
    async predictFile(file) {
        try {
            const formData = new FormData();
            formData.append('file', file);

            const response = await fetch(`${API_BASE_URL}/api/predict/file`, {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Error predicting file:', error);
            throw error;
        }
    },

    // Get API status
    async getStatus() {
        try {
            const response = await fetch(`${API_BASE_URL}/`);
            return await response.json();
        } catch (error) {
            console.error('Error checking API status:', error);
            throw error;
        }
    }
};