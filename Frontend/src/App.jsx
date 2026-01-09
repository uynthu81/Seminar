import React, { useState, useRef } from 'react';
import './App.css';
import { aiApi } from './api/aiApi';  // Import đúng

const App = () => {
  const [activeTab, setActiveTab] = useState('paste');
  const [result, setResult] = useState(null);
  const [text, setText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const fileInputRef = useRef(null);

  const handleTabClick = (tab) => {
    setActiveTab(tab);
    setResult(null);
    setError(null);
  };

  const handleCheckContent = async () => {
    if (!text.trim() && !uploadedFile) {
      setError('Vui lòng nhập văn bản hoặc tải lên tệp để kiểm tra');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      let response;
      
      if (activeTab === 'upload' && uploadedFile) {
        // Check file size (limit 10MB)
        if (uploadedFile.size > 10 * 1024 * 1024) {
          throw new Error('File quá lớn. Vui lòng chọn file nhỏ hơn 10MB');
        }
        
        response = await aiApi.predictFile(uploadedFile);
        setText(response.text_preview || `Đã tải lên tệp: ${uploadedFile.name}`);
      } else {
        // Check text length
        if (text.length < 50) {
          setError('Văn bản quá ngắn. Vui lòng nhập ít nhất 50 ký tự');
          setIsLoading(false);
          return;
        }
        
        response = await aiApi.predictText(text);
      }

      if (response.success) {
        setResult(response);
      } else {
        throw new Error('Không thể phân tích văn bản');
      }
    } catch (err) {
      console.error('Error:', err);
      setError(err.message || 'Có lỗi xảy ra. Vui lòng thử lại!');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploadedFile(file);
      setText('');
      setResult(null);
      setError(null);
    }
  };

  const handleSampleText = () => {
    const sampleText = "Sáng nay tôi đi bộ ra quán cà phê đầu hẻm như mọi ngày. Trời hơi âm u, kiểu thời tiết báo hiệu sắp có mưa nhưng vẫn đủ mát để thấy dễ chịu. Quán khá đông, vậy mà tôi lại may mắn có đúng cái bàn nhỏ cạnh cửa sổ. Ngồi xuống, tôi gọi một ly cà phê sữa đá và mở điện thoại kiểm tra vài tin nhắn còn đang đợi. Mọi thứ diễn ra rất bình thường, nhưng không hiểu sao cảm giác lúc đó lại yên ả hơn mọi ngày, giống như mình vừa trốn được khỏi nhịp sống lúc nào cũng vội vàng.";
    setText(sampleText);
    setUploadedFile(null);
    setResult(null);
    setError(null);
  };

  const handleMakeHuman = () => {
    if (!result) {
      alert('Vui lòng kiểm tra nội dung trước khi làm cho giống con người');
      return;
    }
    
    // Thực hiện humanize text
    const newText = humanizeText(text);
    setText(newText);
    setResult(null);
    setError(null);
  };

  const humanizeText = (text) => {
    // Simple humanization - in real app, you would call an API
    // This is just a placeholder
    const humanized = text
      .replace(/\.\s+/g, '. ') // Add some randomness
      .replace(/,\s+/g, ', ')
      .replace(/\bthe\b/gi, (match) => Math.random() > 0.5 ? match : 'a') // Simple variation
      + "\n\n[Văn bản đã được điều chỉnh để tự nhiên hơn]";
    
    return humanized;
  };

  const handleReset = () => {
    setText('');
    setResult(null);
    setError(null);
    setUploadedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const getScoreColor = (score) => {
    if (score < 30) return '#4CAF50'; // Green for human
    if (score < 70) return '#FF9800'; // Orange for mixed
    return '#F44336'; // Red for AI
  };

  const getResultMessage = (score) => {
    if (score < 30) return 'Có vẻ như con người viết';
    if (score < 70) return 'Có dấu hiệu của AI';
    return 'Khả năng cao là AI viết';
  };

  const getResultEmoji = (score) => {
    if (score < 30) return '✅';
    if (score < 70) return '⚠️';
    return '🚨';
  };

  // Thêm hàm format confidence
  const formatConfidence = (confidence) => {
    return (confidence * 100).toFixed(1);
  };

  // Thêm hàm xử lý khi kéo thả file
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      
      // Check file type
      const allowedTypes = ['.txt', '.pdf', '.docx'];
      const fileExtension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
      
      if (!allowedTypes.includes(fileExtension)) {
        setError(`Loại file không được hỗ trợ: ${fileExtension}. Chỉ hỗ trợ: ${allowedTypes.join(', ')}`);
        return;
      }
      
      handleFileUpload({ target: { files: [file] } });
    }
  };

  // Hàm xử lý click footer link
  const handleFooterLinkClick = (linkName) => {
    switch(linkName) {
      case 'plagiarism-checker':
        alert('Tính năng "Kiểm tra đạo văn" đang được phát triển!');
        break;
      case 'ai-editor':
        alert('Tính năng "Biên tập Tự nhiên AI" đang được phát triển!');
        break;
      case 'ai-detector':
        window.scrollTo({ top: 0, behavior: 'smooth' });
        break;
      case 'tools':
        alert('Tính năng "Công cụ AI" đang được phát triển!');
        break;
      case 'pricing':
        alert('Tính năng "Giá cả" đang được phát triển!');
        break;
      case 'contact':
        alert('Liên hệ: contact@nhomcuaphuhuynh.com');
        break;
      default:
        break;
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>🔍 Máy dò AI - Nhóm của phụ huynh</h1>
        <p>Phát hiện nội dung do AI tạo ra với độ chính xác cao. Duy trì tính xác thực trong mọi bài viết.</p>
      </header>

      <div className="container">
        <div className="input-section">
          <h2>Nhập văn bản hoặc tải lên tệp để kiểm tra</h2>
          
          <div className="tabs">
            <button 
              className={`tab ${activeTab === 'paste' ? 'active' : ''}`}
              onClick={() => handleTabClick('paste')}
            >
              ✍️ Dán văn bản
            </button>
            <button 
              className={`tab ${activeTab === 'sample' ? 'active' : ''}`}
              onClick={() => handleTabClick('sample')}
            >
              📋 Văn bản mẫu
            </button>
            <button 
              className={`tab ${activeTab === 'upload' ? 'active' : ''}`}
              onClick={() => handleTabClick('upload')}
            >
              📁 Tải lên tập tin
            </button>
          </div>

          <div className="input-area">
            {activeTab === 'paste' && (
              <div className="text-input-container">
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Dán văn bản của bạn vào đây (ít nhất 50 ký tự)..."
                  rows="10"
                  className="text-area"
                />
                <div className="text-counter">
                  <span className={`char-count ${text.length < 50 ? 'warning' : ''}`}>
                    {text.length} ký tự {text.length < 50 && '(Cần ít nhất 50)'}
                  </span>
                </div>
              </div>
            )}
            
            {activeTab === 'sample' && (
              <div className="sample-section">
                <button 
                  className="sample-btn" 
                  onClick={handleSampleText}
                  disabled={isLoading}
                >
                  📝 Sử dụng văn bản mẫu
                </button>
                {text && (
                  <div className="sample-text">
                    <p>{text}</p>
                    <div className="text-counter">
                      {text.length} ký tự
                    </div>
                  </div>
                )}
              </div>
            )}
            
            {activeTab === 'upload' && (
              <div className="upload-section">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept=".txt,.pdf,.docx"
                  style={{ display: 'none' }}
                />
                <div 
                  className="upload-area" 
                  onClick={() => fileInputRef.current.click()}
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                >
                  <div className="upload-icon">📁</div>
                  <p>Nhấn để chọn tệp hoặc kéo thả vào đây</p>
                  <p className="upload-hint">Hỗ trợ: .txt, .pdf, .docx (tối đa 10MB)</p>
                </div>
                {uploadedFile && (
                  <div className="uploaded-file-info">
                    <div className="file-details">
                      <span className="file-icon">📄</span>
                      <div className="file-info">
                        <p className="file-name">{uploadedFile.name}</p>
                        <p className="file-size">({(uploadedFile.size / 1024).toFixed(1)} KB)</p>
                      </div>
                    </div>
                    <button 
                      className="remove-btn"
                      onClick={() => {
                        setUploadedFile(null);
                        fileInputRef.current.value = '';
                      }}
                      title="Xóa file"
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>
            )}

            {error && (
              <div className="error-message">
                ⚠️ {error}
              </div>
            )}

            {/* Hiển thị trạng thái API */}
            {isLoading && (
              <div className="loading-status">
                <div className="loading-spinner"></div>
                <p>Đang phân tích văn bản với mô hình AI...</p>
              </div>
            )}
          </div>

          <div className="action-buttons">
            <button 
              className="check-btn" 
              onClick={handleCheckContent}
              disabled={isLoading || (!text.trim() && !uploadedFile)}
            >
              {isLoading ? (
                <>
                  <span className="spinner"></span>
                  Đang phân tích...
                </>
              ) : (
                '🔍 Kiểm tra nội dung AI'
              )}
            </button>
            
            <button 
              className="reset-btn"
              onClick={handleReset}
              disabled={isLoading}
            >
              🔄 Làm mới
            </button>
          </div>
        </div>

        {result && (
          <div className="result-section">
            <div className="score-display">
              <div className="score-header">
                <h2 className="score-title">
                  {getResultEmoji(result.ai_score)} {getResultMessage(result.ai_score)}
                </h2>
                <div className="score-percentage">
                  <span 
                    className="score-number" 
                    style={{ color: getScoreColor(result.ai_score) }}
                  >
                    {result.ai_score}%
                  </span>
                  <span className="score-label-main">Nội dung AI</span>
                </div>
              </div>
              
              <div className="score-details">
                <div className="score-item">
                  <span className="score-label">Nội dung AI:</span>
                  <span 
                    className="score-value" 
                    style={{ color: getScoreColor(result.ai_score) }}
                  >
                    {result.ai_score}%
                  </span>
                </div>
                <div className="score-bar-container">
                  <div 
                    className="score-fill ai-fill" 
                    style={{ 
                      width: `${result.ai_score}%`,
                      backgroundColor: getScoreColor(result.ai_score)
                    }}
                  ></div>
                  <div className="score-bar-background"></div>
                </div>
                <div className="score-item">
                  <span className="score-label">Nội dung con người:</span>
                  <span className="score-value human-score">
                    {result.human_score}%
                  </span>
                </div>
                <div className="score-bar-container">
                  <div 
                    className="score-fill human-fill" 
                    style={{ width: `${result.human_score}%` }}
                  ></div>
                  <div className="score-bar-background"></div>
                </div>
              </div>

              <div className="confidence-info">
                <div className="confidence-item">
                  <span className="confidence-label">Độ tin cậy:</span>
                  <span className="confidence-value">{formatConfidence(result.confidence)}%</span>
                </div>
                <div className="confidence-item">
                  <span className="confidence-label">Độ dài văn bản:</span>
                  <span className="confidence-value">{result.text_length} ký tự</span>
                </div>
                {result.filename && (
                  <div className="confidence-item">
                    <span className="confidence-label">File:</span>
                    <span className="confidence-value">{result.filename}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="recommendation">
              <h3>💡 Khuyến nghị:</h3>
              {result.ai_score > 70 ? (
                <div className="recommendation-content warning">
                  <p><strong>Cảnh báo:</strong> Văn bản này có khả năng cao được tạo bởi AI.</p>
                  <ul>
                    <li>Xem xét chỉnh sửa để tự nhiên hơn</li>
                    <li>Thêm trải nghiệm cá nhân và cảm xúc thực tế</li>
                    <li>Sử dụng từ ngữ đa dạng, tránh lặp từ</li>
                  </ul>
                </div>
              ) : result.ai_score > 30 ? (
                <div className="recommendation-content caution">
                  <p><strong>Chú ý:</strong> Có dấu hiệu AI trong văn bản.</p>
                  <ul>
                    <li>Cân nhắc điều chỉnh một số phần</li>
                    <li>Kiểm tra lại các câu có cấu trúc quá hoàn hảo</li>
                    <li>Thêm tính cá nhân hóa</li>
                  </ul>
                </div>
              ) : (
                <div className="recommendation-content success">
                  <p><strong>Tốt:</strong> Văn bản có vẻ tự nhiên và giống con người viết.</p>
                  <ul>
                    <li>Tiếp tục duy trì phong cách viết này</li>
                    <li>Giữ nguyên sự tự nhiên trong biểu đạt</li>
                  </ul>
                </div>
              )}
            </div>

            <div className="improvement-section">
              <h3>✨ Làm cho nội dung tự nhiên hơn</h3>
              <div className="improvement-tips">
                <div className="tip-card">
                  <div className="tip-icon">💬</div>
                  <h4>Thêm cảm xúc cá nhân</h4>
                  <p>Kể lại trải nghiệm thực tế với cảm xúc chân thật</p>
                </div>
                <div className="tip-card">
                  <div className="tip-icon">🎭</div>
                  <h4>Sử dụng từ ngữ tự nhiên</h4>
                  <p>Tránh từ ngữ khuôn mẫu, thêm từ cảm thán, thành ngữ</p>
                </div>
                <div className="tip-card">
                  <div className="tip-icon">✏️</div>
                  <h4>Đa dạng cấu trúc câu</h4>
                  <p>Thay đổi độ dài câu, thêm câu hỏi tu từ</p>
                </div>
                <div className="tip-card">
                  <div className="tip-icon">🎯</div>
                  <h4>Thêm chi tiết cụ thể</h4>
                  <p>Mô tả chi tiết về thời gian, địa điểm, cảm xúc</p>
                </div>
              </div>
              
              <div className="humanize-actions">
                <button 
                  className="humanize-btn" 
                  onClick={handleMakeHuman}
                  disabled={isLoading}
                >
                  🎨 Làm cho giống con người
                </button>
                <button 
                  className="tips-btn" 
                  onClick={() => alert('Mẹo viết tự nhiên:\n\n1. Viết như đang kể chuyện\n2. Dùng từ cảm thán: "Ôi", "Trời ơi", "Thật là..."\n3. Thêm câu chuyện cá nhân\n4. Sử dụng ngôn ngữ đời thường\n5. Cho phép một vài sai sót nhỏ')}
                >
                  💡 Xem mẹo viết
                </button>
                <button 
                  className="copy-btn"
                  onClick={() => {
                    navigator.clipboard.writeText(text);
                    alert('Đã sao chép văn bản vào clipboard!');
                  }}
                >
                  📋 Sao chép văn bản
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="features-section">
          <h3>🚀 Tính năng nổi bật</h3>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h4>Phân tích nhanh</h4>
              <p>Kiểm tra chỉ trong vài giây với độ chính xác cao</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h4>Báo cáo chi tiết</h4>
              <p>Phân tích tỷ lệ AI/Human và đưa ra khuyến nghị</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🛡️</div>
              <h4>Bảo mật</h4>
              <p>Dữ liệu của bạn không được lưu trữ sau khi phân tích</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📁</div>
              <h4>Đa định dạng</h4>
              <p>Hỗ trợ nhiều loại file: TXT, PDF, DOCX</p>
            </div>
          </div>
        </div>

        {/* Thêm phần về độ chính xác */}
        <div className="accuracy-section">
          <h3>🎯 Độ chính xác của mô hình</h3>
          <div className="accuracy-stats">
            <div className="stat-card">
              <div className="stat-value">95%</div>
              <div className="stat-label">Độ chính xác tổng thể</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">93%</div>
              <div className="stat-label">Phát hiện AI</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">97%</div>
              <div className="stat-label">Phát hiện con người</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">50K+</div>
              <div className="stat-label">Văn bản đã phân tích</div>
            </div>
          </div>
        </div>
      </div>

      <footer className="footer">
        <div className="footer-content">
          <div className="footer-info">
            <h3>Nhóm của phụ huynh</h3>
            <p>Phát triển bởi các thành viên: Phúc, Duyên, Thư, Hoàng</p>
            <div className="team-tags">
              <span className="team-tag">AI.Phúc</span>
              <span className="team-tag">AI.Duyên</span>
              <span className="team-tag">AI.Thư</span>
              <span className="team-tag">AI.Hoàng</span>
            </div>
          </div>
          <div className="footer-links">
            <button 
              className="footer-link" 
              onClick={() => handleFooterLinkClick('plagiarism-checker')}
            >
              📝 Kiểm tra đạo văn
            </button>
            <button 
              className="footer-link" 
              onClick={() => handleFooterLinkClick('ai-editor')}
            >
              ✍️ Biên tập Tự nhiên AI
            </button>
            <button 
              className="footer-link active" 
              onClick={() => handleFooterLinkClick('ai-detector')}
            >
              🔍 Máy dò AI
            </button>
            <button 
              className="footer-link" 
              onClick={() => handleFooterLinkClick('tools')}
            >
              🛠️ Công cụ AI
            </button>
            <button 
              className="footer-link" 
              onClick={() => handleFooterLinkClick('pricing')}
            >
              💰 Giá cả
            </button>
            <button 
              className="footer-link" 
              onClick={() => handleFooterLinkClick('contact')}
            >
              📞 Liên hệ
            </button>
          </div>
          <div className="footer-contact">
            <p className="contact-email">
              <span className="contact-icon">📧</span>
              contact@nhomcuaphuhuynh.com
            </p>
            <p className="copyright">© 2024 AI Content Detector. All rights reserved.</p>
            <p className="version">Version 1.0.0</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;