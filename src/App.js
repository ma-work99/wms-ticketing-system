import React, { useState, useRef } from 'react';
import { ChevronRight, ChevronLeft, Upload, X, Search, CheckCircle, AlertTriangle, Plus, Trash2, Camera } from 'lucide-react';

const WMSTicketingSystem = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [faqData, setFaqData] = useState([
    {
      id: 1,
      issue: "Unable to find this pallet",
      solution: "User need to inform warehouse to confirm delivery",
      photo: null
    },
    {
      id: 2,
      issue: "QR code not readable",
      solution: "Clean the QR code surface and try again. If still not working, manually enter the code",
      photo: null
    }
  ]);
  
  const [userInfo, setUserInfo] = useState({
    name: '',
    pcPlant: ''
  });
  
  const [issueInfo, setIssueInfo] = useState({
    source: '',
    errorMessage: '',
    stepsToReproduce: '',
    photos: []
  });
  
  const [showSolution, setShowSolution] = useState(false);
  const [foundSolution, setFoundSolution] = useState(null);
  const [solutionConfirmed, setSolutionConfirmed] = useState(false);
  const [newFaqItem, setNewFaqItem] = useState({ issue: '', solution: '', photo: null });
  
  const fileInputRef = useRef(null);
  const faqPhotoInputRef = useRef(null);
  
  const plants = ['TF1', 'TF2', 'BODY1', 'BODY2', 'ETM'];
  const issueSources = ['Receiving', 'Storage', 'Supply to Line', 'SPS', 'Synchro'];

  // FAQ Management Functions
  const handleAddFaq = () => {
    if (newFaqItem.issue && newFaqItem.solution) {
      setFaqData([...faqData, { 
        ...newFaqItem, 
        id: faqData.length + 1 
      }]);
      setNewFaqItem({ issue: '', solution: '', photo: null });
    }
  };
  
  const handleDeleteFaq = (id) => {
    setFaqData(faqData.filter(item => item.id !== id));
  };
  
  const handleFaqPhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setNewFaqItem({ ...newFaqItem, photo: e.target.result });
      };
      reader.readAsDataURL(file);
    }
  };

  // User Info Functions
  const handleUserInfoNext = () => {
    if (userInfo.name && userInfo.pcPlant) {
      setCurrentPage(3);
    }
  };

  // Issue Info Functions
  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files);
    const remainingSlots = 10 - issueInfo.photos.length;
    const filesToAdd = files.slice(0, remainingSlots);
    
    Promise.all(
      filesToAdd.map(file => {
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target.result);
          reader.readAsDataURL(file);
        });
      })
    ).then(results => {
      setIssueInfo({
        ...issueInfo,
        photos: [...issueInfo.photos, ...results]
      });
    });
  };
  
  const removePhoto = (index) => {
    setIssueInfo({
      ...issueInfo,
      photos: issueInfo.photos.filter((_, i) => i !== index)
    });
  };
  
  const detectErrorSolution = () => {
    const errorMsg = issueInfo.errorMessage.toLowerCase().trim();
    const solution = faqData.find(item => 
      errorMsg.includes(item.issue.toLowerCase())
    );
    
    if (solution) {
      setFoundSolution(solution);
      setShowSolution(true);
    } else {
      setFoundSolution(null);
      setShowSolution(false);
      // Proceed with submission
      handleSubmitTicket();
    }
  };
  
  const handleSubmitTicket = () => {
    alert(`Ticket submitted successfully!\n\nUser: ${userInfo.name}\nPlant: ${userInfo.pcPlant}\nIssue Source: ${issueInfo.source}\nError: ${issueInfo.errorMessage}`);
    // Reset form
    setUserInfo({ name: '', pcPlant: '' });
    setIssueInfo({ source: '', errorMessage: '', stepsToReproduce: '', photos: [] });
    setShowSolution(false);
    setFoundSolution(null);
    setSolutionConfirmed(false);
    setCurrentPage(1);
  };

  // Page Components
  const FAQPage = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-6 rounded-lg">
        <h2 className="text-2xl font-bold mb-2">FAQ Management</h2>
        <p className="opacity-90">Admin panel to manage issue solutions</p>
      </div>
      
      {/* Add New FAQ */}
      <div className="bg-white border rounded-lg p-6 shadow-sm">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">Add New FAQ Item</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Issue Description</label>
            <input
              type="text"
              value={newFaqItem.issue}
              onChange={(e) => setNewFaqItem({ ...newFaqItem, issue: e.target.value })}
              placeholder="e.g., Unable to find this pallet"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Solution</label>
            <textarea
              value={newFaqItem.solution}
              onChange={(e) => setNewFaqItem({ ...newFaqItem, solution: e.target.value })}
              placeholder="e.g., User need to inform warehouse to confirm delivery"
              rows="3"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Issue Photo (Optional)</label>
            <div className="flex items-center space-x-4">
              <input
                ref={faqPhotoInputRef}
                type="file"
                accept="image/*"
                onChange={handleFaqPhotoUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => faqPhotoInputRef.current?.click()}
                className="flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <Camera className="w-4 h-4 mr-2" />
                Upload Photo
              </button>
              {newFaqItem.photo && (
                <div className="relative">
                  <img src={newFaqItem.photo} alt="FAQ" className="w-16 h-16 object-cover rounded" />
                  <button
                    onClick={() => setNewFaqItem({ ...newFaqItem, photo: null })}
                    className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          </div>
          <button
            onClick={handleAddFaq}
            className="flex items-center px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add FAQ Item
          </button>
        </div>
      </div>
      
      {/* Existing FAQ Items */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800">Existing FAQ Items</h3>
        {faqData.map((item) => (
          <div key={item.id} className="bg-white border rounded-lg p-4 shadow-sm">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h4 className="font-medium text-gray-800">Issue: {item.issue}</h4>
                  {item.photo && (
                    <img src={item.photo} alt="Issue" className="w-12 h-12 object-cover rounded" />
                  )}
                </div>
                <p className="text-gray-600 text-sm">Solution: {item.solution}</p>
              </div>
              <button
                onClick={() => handleDeleteFaq(item.id)}
                className="text-red-500 hover:text-red-700 p-1"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
      
      <div className="flex justify-end">
        <button
          onClick={() => setCurrentPage(2)}
          className="flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Next: User Information
          <ChevronRight className="w-4 h-4 ml-2" />
        </button>
      </div>
    </div>
  );

  const UserInfoPage = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-green-600 to-green-800 text-white p-6 rounded-lg">
        <h2 className="text-2xl font-bold mb-2">User Information</h2>
        <p className="opacity-90">Please provide your details</p>
      </div>
      
      <div className="bg-white border rounded-lg p-6 shadow-sm space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Full Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={userInfo.name}
            onChange={(e) => setUserInfo({ ...userInfo, name: e.target.value })}
            placeholder="Enter your full name"
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            PC Plant <span className="text-red-500">*</span>
          </label>
          <select
            value={userInfo.pcPlant}
            onChange={(e) => setUserInfo({ ...userInfo, pcPlant: e.target.value })}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">Select your plant</option>
            {plants.map(plant => (
              <option key={plant} value={plant}>{plant}</option>
            ))}
          </select>
        </div>
      </div>
      
      <div className="flex justify-between">
        <button
          onClick={() => setCurrentPage(1)}
          className="flex items-center px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
        >
          <ChevronLeft className="w-4 h-4 mr-2" />
          Back to FAQ
        </button>
        <button
          onClick={handleUserInfoNext}
          disabled={!userInfo.name || !userInfo.pcPlant}
          className="flex items-center px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          Next: Issue Information
          <ChevronRight className="w-4 h-4 ml-2" />
        </button>
      </div>
    </div>
  );

  const IssueInfoPage = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-red-600 to-red-800 text-white p-6 rounded-lg">
        <h2 className="text-2xl font-bold mb-2">Issue Information</h2>
        <p className="opacity-90">Describe the problem you're experiencing</p>
      </div>
      
      <div className="bg-white border rounded-lg p-6 shadow-sm space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Issue Source <span className="text-red-500">*</span>
          </label>
          <select
            value={issueInfo.source}
            onChange={(e) => setIssueInfo({ ...issueInfo, source: e.target.value })}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
          >
            <option value="">Select issue source</option>
            {issueSources.map(source => (
              <option key={source} value={source}>{source}</option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Error Message <span className="text-red-500">*</span>
          </label>
          <textarea
            value={issueInfo.errorMessage}
            onChange={(e) => setIssueInfo({ ...issueInfo, errorMessage: e.target.value })}
            placeholder="e.g., Unable to find this pallet"
            rows="3"
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Steps to Reproduce <span className="text-red-500">*</span>
          </label>
          <textarea
            value={issueInfo.stepsToReproduce}
            onChange={(e) => setIssueInfo({ ...issueInfo, stepsToReproduce: e.target.value })}
            placeholder="e.g., Use Receiving function in PDA and scan QR code on the box"
            rows="4"
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Issue Photos (Maximum 10 photos)
          </label>
          <div className="space-y-4">
            <div className="flex items-center">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={issueInfo.photos.length >= 10}
                className="flex items-center px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors disabled:bg-gray-200 disabled:text-gray-500"
              >
                <Upload className="w-4 h-4 mr-2" />
                Upload Photos ({issueInfo.photos.length}/10)
              </button>
            </div>
            
            {issueInfo.photos.length > 0 && (
              <div className="grid grid-cols-3 gap-4">
                {issueInfo.photos.map((photo, index) => (
                  <div key={index} className="relative">
                    <img
                      src={photo}
                      alt={`Issue ${index + 1}`}
                      className="w-full h-24 object-cover rounded-lg border"
                    />
                    <button
                      onClick={() => removePhoto(index)}
                      className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-red-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Solution Detection */}
      {showSolution && foundSolution && 
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="w-6 h-6 text-yellow-600 mt-1" />
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-yellow-800 mb-2">Solution Found!</h3>
              <p className="text-yellow-700 mb-4">
                We found a solution for the error "{foundSolution.issue}":
              </p>
              <div className="bg-white p-4 rounded border border-yellow-200 mb-4">
                <p className="text-gray-800"></p>{foundSolution.sol}
              </div>
            </div>
          </div>
        </div>  
      }
    </div>
  );
}
export default WMSTicketingSystem;