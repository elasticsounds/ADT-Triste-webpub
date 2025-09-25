import { state, setState } from './modules/state.js';
import { ActivityTypes } from './modules/utils.js';
import { initializeActivityAudioElements, playActivitySound } from './modules/audio.js';
import { prepareMultipleChoice } from './modules/activities/multiple_choice.js';
import { prepareSorting } from './modules/activities/sorting.js';
import { prepareMatching } from './modules/activities/matching.js';
import { prepareTrueFalse } from './modules/activities/true_false.js';
import { validateInputs } from './modules/activities/validation.js';
import { preparefillInBlank } from './modules/activities/fill_in_blank.js';
import { prepareFillInTable } from './modules/activities/fill_in_table.js';
import { prepareOpenEnded } from './modules/activities/open_ended.js';
import { translateText } from './modules/translations.js';
import { nextPage } from './modules/navigation.js';

// Enhanced updateResetButtonVisibility function
// export const updateResetButtonVisibility = function(checkForUserData = true) {
//     const resetButton = document.getElementById("reset-button");
//     if (!resetButton) return;
    
//     const activitySection = document.querySelector('section[role="activity"]');
//     if (!activitySection) {
//         resetButton.classList.add("hidden");
//         return;
//     }
    
//     const activityType = activitySection.dataset.sectionType;
    
//     // Only show reset button if the activity type should have a reset button
//     const shouldHaveResetButton = (
//         activityType === ActivityTypes.OPEN_ENDED_ANSWER || 
//         activityType === ActivityTypes.FILL_IN_THE_BLANK || 
//         activityType === ActivityTypes.SORTING ||
//         activityType === ActivityTypes.FILL_IN_A_TABLE ||
//         activityType === ActivityTypes.MULTIPLE_CHOICE ||
//         activityType === ActivityTypes.MATCHING ||
//         activityType === ActivityTypes.TRUE_FALSE
//     );
    
//     if (!shouldHaveResetButton) {
//         resetButton.classList.add("hidden");
//         return;
//     }
    
//     // Check if there's data to reset (only if requested)
//     if (checkForUserData) {
//         // Get activityId here since we're not in the activityHasUserData function scope
//         const activityId = location.pathname
//             .substring(location.pathname.lastIndexOf("/") + 1)
//             .split(".")[0];
            
//         const hasUserData = (function() {
//             switch (activityType) {
//                 case ActivityTypes.OPEN_ENDED_ANSWER:
//                     const openEndedInputs = document.querySelectorAll('textarea, input[type="text"]');
//                     return Array.from(openEndedInputs).some(input => input.value.trim() !== '');
                
//                 case ActivityTypes.SORTING:
//                     const placedItems = document.querySelectorAll('.placed-word');
//                     const hasSavedData = Object.keys(localStorage).some(key => 
//                         key.startsWith(`${activityId}_aria-`) || 
//                         key.startsWith(`${activityId}_sorting_`)
//                     );
//                     return placedItems.length > 0 || hasSavedData;
                    
//                 // other cases...
                
//                 default:
//                     return false;
//             }
//         })();
        
//         if (hasUserData) {
//             resetButton.classList.remove("hidden");
//         } else {
//             resetButton.classList.add("hidden");
//         }
//     } else {
//         // When called with false, we're explicitly hiding the button
//         resetButton.classList.add("hidden");
//     }
// };

// Function to update reset button visibility
export const updateResetButtonVisibility = () => {
    const resetButton = document.getElementById("reset-button");
    if (!resetButton) return;
    
    // Check if there's any user data for this activity
    const hasUserData = checkForUserData();
    
    // Show/hide button based on result
    if (hasUserData) {
      resetButton.classList.remove("hidden");
    } else {
      resetButton.classList.add("hidden");
    }
  };


export const prepareActivity = () => {
    // Initialize audio at the start of activity preparation
    initializeActivityAudioElements();
    // Select all sections with role="activity"
    const activitySections = document.querySelectorAll('section[role="activity"]');
    const submitButton = document.getElementById("submit-button");
    const resetButton = document.getElementById("reset-button");

    if (activitySections.length === 0) {
        if (submitButton) {
            submitButton.style.display = "none";
        }
        if (resetButton) {
            resetButton.style.display = "none";
        }
        return;
    }

    if (!submitButton) {
        console.warn("Submit button not found");
        return;
    }

    activitySections.forEach((section) => {
        const activityType = section.dataset.sectionType;
        setupActivitySection(section, activityType, submitButton);
    });

    // Add click handler for reset button
    if (resetButton) {
        resetButton.addEventListener("click", handleResetActivity);
    }

    // Check reset button visibility on load
    updateResetButtonVisibility();
};

// Simple function to check if there's any user data in localStorage for this page
export const checkForUserData = () => {
    // Get current activity ID from URL
    const activityId = location.pathname
      .substring(location.pathname.lastIndexOf("/") + 1)
      .split(".")[0];
    
    // Look for any keys in localStorage that start with this activityId
    return Object.keys(localStorage).some(key => 
      key.startsWith(`${activityId}_`) && 
      key !== `${activityId}_success`
    );
  };

// 2. Next, let's add a simpler function to just check for data:
export const showResetButtonIfNeeded = () => {
    const resetButton = document.getElementById("reset-button");
    if (!resetButton) return;
    
    const activitySection = document.querySelector('section[role="activity"]');
    if (!activitySection) {
        resetButton.classList.add("hidden");
        return;
    }
    
    const activityType = activitySection.dataset.sectionType;
    const activityId = location.pathname
        .substring(location.pathname.lastIndexOf("/") + 1)
        .split(".")[0];
    
    // Check for user data based on activity type
    let hasUserData = false;
    
    switch (activityType) {
        case ActivityTypes.OPEN_ENDED_ANSWER:
            const openEndedInputs = document.querySelectorAll('textarea, input[type="text"]');
            hasUserData = Array.from(openEndedInputs).some(input => input.value.trim() !== '');
            break;
            
        case ActivityTypes.SORTING:
            const placedItems = document.querySelectorAll('.placed-word');
            hasUserData = placedItems.length > 0 || 
                Object.keys(localStorage).some(key => 
                    key.startsWith(`${activityId}_aria-`) || 
                    key.startsWith(`${activityId}_sorting_`)
                );
            break;
            
        // Additional cases for other activity types...
            
        default:
            hasUserData = false;
    }
    
    // Show or hide the button based on whether we have data
    if (hasUserData) {
        resetButton.classList.remove("hidden");
    } else {
        resetButton.classList.add("hidden");
    }
};

// Function to handle activity reset
const handleResetActivity = () => {
    // Get current activity ID
    const activityId = location.pathname
      .substring(location.pathname.lastIndexOf("/") + 1)
      .split(".")[0];
    
    // Clear all localStorage items for this activity
    Object.keys(localStorage)
      .filter(key => key.startsWith(`${activityId}_`))
      .forEach(key => localStorage.removeItem(key));
    
    // Reset the UI based on activity type
    const activitySection = document.querySelector('section[role="activity"]');
    if (activitySection) {
      const activityType = activitySection.dataset.sectionType;
      
      if (activityType === ActivityTypes.SORTING) {
        // For sorting activities, use the existing reset function
        import('./modules/activities/sorting.js').then(module => {
          if (module.resetActivity) {
            module.resetActivity();
          }
        });
      } else if (activityType === ActivityTypes.OPEN_ENDED_ANSWER) {
        // Clear all text inputs/textareas
        document.querySelectorAll('textarea, input[type="text"]').forEach(input => {
          input.value = '';
        });
      } else if (activityType === ActivityTypes.FILL_IN_THE_BLANK) {
        // Reset fill-in-the-blank activities
        resetFillInBlankActivity(activityId);
      } else if (activityType === ActivityTypes.FILL_IN_A_TABLE) {
        // Reset fill-in-table activities
        resetFillInTableActivity(activityId);
      } else if (activityType === ActivityTypes.MULTIPLE_CHOICE) {
        // Reset multiple choice activities
        resetMultipleChoiceActivity(activityId);
      } else if (activityType === ActivityTypes.MATCHING) {
        // For matching activities, use the module's reset function
        import('./modules/activities/matching.js').then(module => {
            if (module.resetActivity) {
            module.resetActivity();
            }
        });
      } else if (activityType === ActivityTypes.TRUE_FALSE) {
        // Reset true/false activities
        resetTrueFalseActivity(activityId);
      }
    }
    
    // Play reset sound
    playActivitySound('reset');
    
    // Reset the submit button
    const submitButton = document.getElementById("submit-button");
    if (submitButton) {
      submitButton.textContent = translateText("submit-text");
      submitButton.setAttribute("aria-label", translateText("submit-text"));
      submitButton.removeEventListener("click", nextPage);
      
      if (state.validateHandler) {
        submitButton.addEventListener("click", state.validateHandler);
      }
    }

    // Clear feedback elements
    clearAllFeedback();
    
    // Hide the reset button (no data now)
    updateResetButtonVisibility();
};

// Reset implementations for different activity types
const resetFillInBlankActivity = (activityId) => {
    // Find all fill-in-blank inputs within the correct section
    const activitySection = document.querySelector('section[data-section-type="activity_fill_in_the_blank"]');
    const inputs = activitySection ? 
        activitySection.querySelectorAll('input[type="text"]:not(#filter-input)') : 
        document.querySelectorAll('.blank-input, input[type="text"]:not(#filter-input)');
    
    inputs.forEach(input => {
        // Clear the input value
        input.value = '';
        
        // Remove any validation styling
        input.classList.remove(
            "border-green-500", "focus:border-green-500", "focus:ring-green-200",
            "border-red-500", "focus:border-red-500", "focus:ring-red-200"
        );
        
        // Clear stored values in localStorage
        const inputId = input.getAttribute("data-aria-id") || input.getAttribute("data-activity-item");
        if (inputId) {
            const localStorageKey = `${activityId}_${inputId}`;
            localStorage.removeItem(localStorageKey);
        }
    });
    
    // Remove any feedback icons
    document.querySelectorAll("[class^='feedback-icon-for-']").forEach(icon => {
        icon.remove();
    });
    
    // Also remove feedback message containers
    document.querySelectorAll(".feedback-container").forEach(container => {
        container.innerHTML = '';
    });
};

const resetFillInTableActivity = (activityId) => {
    // Find all table inputs within the correct section
    const activitySection = document.querySelector('section[data-section-type="activity_fill_in_a_table"]');
    const inputs = activitySection ? 
        activitySection.querySelectorAll('input[type="text"]:not(#filter-input), textarea:not(#filter-input)') : 
        document.querySelectorAll('td input[type="text"]:not(#filter-input), td textarea:not(#filter-input)');
    
    inputs.forEach(input => {
        // Clear the input value
        input.value = '';
        
        // Remove any validation styling from the input
        input.classList.remove(
            "border-green-500", "focus:border-green-500", "focus:ring-green-200",
            "border-red-500", "focus:border-red-500", "focus:ring-red-200"
        );
        
        // Remove cell highlighting
        const cell = input.closest('td, th');
        if (cell) {
            cell.classList.remove(
                'bg-green-50', 'bg-red-50', 
                'border-green-300', 'border-red-300',
                'cell-highlight', 'bg-blue-50'
            );
        }
        
        // Clear stored values in localStorage
        const inputId = input.getAttribute("data-aria-id") || input.getAttribute("data-activity-item");
        if (inputId) {
            const localStorageKey = `${activityId}_${inputId}`;
            localStorage.removeItem(localStorageKey);
        }
    });
    
    // Remove any feedback icons
    document.querySelectorAll("[class^='feedback-icon-for-']").forEach(icon => {
        icon.remove();
    });
    
    // Also remove feedback message containers
    document.querySelectorAll(".feedback-container").forEach(container => {
        container.innerHTML = '';
    });
};

const resetMultipleChoiceActivity = (activityId) => {
    // Find all radio button inputs for multiple choice
    const activitySection = document.querySelector('section[data-section-type="activity_multiple_choice"]');
    const radioButtons = activitySection ? 
        activitySection.querySelectorAll('input[type="radio"]') : 
        document.querySelectorAll('input[type="radio"]');
    
    // Uncheck all radio buttons
    radioButtons.forEach(radio => {
        radio.checked = false;
    });
    
    // Reset option styling
    document.querySelectorAll(".activity-option span").forEach(option => {
        option.classList.remove(
            "bg-green-100", "bg-red-100", 
            "border-green-600", "border-red-600", 
            "border-2"
        );
        
        // Remove feedback marks
        const mark = option.querySelector(".mark");
        if (mark) mark.remove();
        
        // Remove screen reader text
        const srText = option.querySelector(".sr-only");
        if (srText) srText.remove();
    });
    
    // Clear stored selection in localStorage
    localStorage.removeItem(`${activityId}_selectedOption`);
};

const resetMatchingActivity = (activityId) => {
    // Find all matching items
    const matchingItems = document.querySelectorAll('.matching-item');
    
    // Reset matching items
    matchingItems.forEach(item => {
        // Remove matched class and styling
        item.classList.remove('matched', 'correct-match', 'incorrect-match');
        
        // Remove connection lines
        document.querySelectorAll('.connection-line').forEach(line => line.remove());
        
        // Reset item positions if draggable matching
        if (item.style.transform) {
            item.style.transform = '';
        }
        
        // Remove any matching icons
        const icon = item.querySelector('.match-icon');
        if (icon) icon.remove();
    });
    
    // Clear localStorage data
    Object.keys(localStorage)
        .filter(key => key.startsWith(`${activityId}_matching_`))
        .forEach(key => localStorage.removeItem(key));
};

const resetTrueFalseActivity = (activityId) => {
    // Find all true/false radio buttons
    const activitySection = document.querySelector('section[data-section-type="activity_true_false"]');
    const radioButtons = activitySection ? 
        activitySection.querySelectorAll('input[type="radio"]') : 
        document.querySelectorAll('input[type="radio"]');
    
    // Uncheck all radio buttons
    radioButtons.forEach(radio => {
        radio.checked = false;
    });
    
    // Reset option styling
    document.querySelectorAll(".statement-option").forEach(option => {
        option.classList.remove(
            "bg-green-100", "bg-red-100", 
            "border-green-300", "border-red-300"
        );
        
        // Remove feedback marks
        const icon = option.querySelector(".feedback-icon");
        if (icon) icon.remove();
    });
    
    // Clear stored selections in localStorage
    Object.keys(localStorage)
        .filter(key => key.startsWith(`${activityId}_tf_`))
        .forEach(key => localStorage.removeItem(key));
};

// New function to clear all types of feedback
const clearAllFeedback = () => {
    // 1. Clear feedback icons (checkmarks, X marks)
    document.querySelectorAll(".feedback-icon, [class^='feedback-icon-for-']").forEach(icon => {
        icon.remove();
    });
    
    // 2. Clear feedback containers and messages
    document.querySelectorAll(".feedback-container").forEach(container => {
        container.innerHTML = '';
    });
    
    // 3. Clear validation styling on inputs
    document.querySelectorAll("input, textarea").forEach(input => {
        // Remove validation-related classes
        input.classList.remove(
            "border-green-500", "focus:border-green-500", "focus:ring-green-200",
            "border-red-500", "focus:border-red-500", "focus:ring-red-200",
            "border-orange-500", "focus:border-orange-500", "focus:ring-orange-200"
        );
        
        // Remove validation attributes
        input.removeAttribute("aria-invalid");
        input.removeAttribute("aria-describedby");
        input.removeAttribute("data-has-gibberish-feedback");
        input.removeAttribute("data-has-profanity-feedback");
    });
    
    // 4. Clear validation marks on multiple choice options
    document.querySelectorAll(".activity-option span").forEach(option => {
        // Remove option styling
        option.classList.remove(
            "bg-green-100", "bg-red-100", 
            "border-green-600", "border-red-600", 
            "border-2"
        );
        
        // Remove all feedback marks (ticks, crosses)
        const marks = option.querySelectorAll(".mark");
        marks.forEach(mark => mark.remove());
        
        // Remove screen reader text
        const srText = option.querySelector(".sr-only");
        if (srText) srText.remove();
    });
    
    // 5. Clear any toast messages
    const toast = document.getElementById("toast");
    if (toast) {
        toast.textContent = "";
        toast.classList.add("hidden");
        toast.classList.remove(
            "bg-red-200", "text-red-700", 
            "bg-green-200", "text-green-700",
            "bg-orange-200", "text-orange-700"
        );
    }
    
    // 6. Clear feedback element
    const feedbackElement = document.getElementById("feedback");
    if (feedbackElement) {
        feedbackElement.textContent = "";
        feedbackElement.classList.remove("text-red-500", "text-green-500");
    }
    
    // 7. Restore original appearance of placed words in sorting activities
    document.querySelectorAll('.placed-word').forEach(word => {
        word.classList.remove(
            'bg-green-100', 'border-green-300',
            'bg-red-100', 'border-red-300'
        );
        
        // Remove validation marks
        const mark = word.querySelector('.validation-mark');
        if (mark) mark.remove();
    });
};

// Reset functions for different activity types
const resetOpenEndedActivity = (activityId) => {
    // Find all inputs within the activity section to be more precise
    const activitySection = document.querySelector('section[data-section-type="activity_open_ended_answer"]');
    const inputs = activitySection ? 
        activitySection.querySelectorAll('textarea, input[type="text"]') : 
        document.querySelectorAll('textarea, input[type="text"]');
    
    inputs.forEach(input => {
        // Clear the input value
        input.value = '';
        
        // Remove any validation styling
        input.classList.remove(
            "border-green-500", "focus:border-green-500", "focus:ring-green-200",
            "border-red-500", "focus:border-red-500", "focus:ring-red-200"
        );
        
        // Clear stored values in localStorage
        const inputId = input.getAttribute("data-aria-id");
        if (inputId) {
            const localStorageKey = `${activityId}_${inputId}`;
            localStorage.removeItem(localStorageKey);
        }
    });
    
    // Remove any feedback icons - using more specific selectors
    document.querySelectorAll("[class^='feedback-icon-for-']").forEach(icon => {
        icon.remove();
    });
    
    // Also remove feedback message containers
    document.querySelectorAll(".feedback-container").forEach(container => {
        container.innerHTML = '';
    });
};

const setupActivitySection = (section, activityType, submitButton) => {
    switch (activityType) {
        case ActivityTypes.MULTIPLE_CHOICE:
            prepareMultipleChoice(section);
            setState('validateHandler', () => validateInputs(ActivityTypes.MULTIPLE_CHOICE));
            break;
            
        case ActivityTypes.FILL_IN_THE_BLANK:
            preparefillInBlank(section);
            setState('validateHandler', () => validateInputs(ActivityTypes.FILL_IN_THE_BLANK));
            break;
            
        case ActivityTypes.OPEN_ENDED_ANSWER:
            prepareOpenEnded(section);
            setState('validateHandler', () => validateInputs(ActivityTypes.OPEN_ENDED_ANSWER));
            break;
            
        case ActivityTypes.SORTING:
            prepareSorting(section);
            setState('validateHandler', () => validateInputs(ActivityTypes.SORTING));
            break;
            
        case ActivityTypes.MATCHING:
            prepareMatching(section);
            setState('validateHandler', () => validateInputs(ActivityTypes.MATCHING));
            break;
            
        case ActivityTypes.TRUE_FALSE:
            prepareTrueFalse(section);
            setState('validateHandler', () => validateInputs(ActivityTypes.TRUE_FALSE));
            break;
            
        case ActivityTypes.FILL_IN_A_TABLE:
            prepareFillInTable(section);
            setState('validateHandler', () => validateInputs(ActivityTypes.FILL_IN_A_TABLE));
            break;
            
        default:
            console.error("Unknown activity type:", activityType);
    }

    if (state.validateHandler) {
        submitButton.removeEventListener("click", state.validateHandler);
        submitButton.addEventListener("click", state.validateHandler);
    }
};

// Enhanced check for sorting activity user data
const activityHasUserData = (activityType) => {
    const activityId = location.pathname
        .substring(location.pathname.lastIndexOf("/") + 1)
        .split(".")[0];
        
    switch (activityType) {
        case ActivityTypes.OPEN_ENDED_ANSWER:
            // Check if any textareas or text inputs have content
            const openEndedInputs = document.querySelectorAll('textarea, input[type="text"]');
            return Array.from(openEndedInputs).some(input => input.value.trim() !== '');
            
        case ActivityTypes.FILL_IN_THE_BLANK:
            // Check if any blank inputs have content
            const blankInputs = document.querySelectorAll('.blank-input');
            return Array.from(blankInputs).some(input => input.value.trim() !== '');
            
        case ActivityTypes.SORTING:
            // Check if any items have been sorted/placed
            const placedItems = document.querySelectorAll('.placed-word');
            
            // Also check localStorage for any saved data
            const hasSavedData = Object.keys(localStorage).some(key => 
                key.startsWith(`${activityId}_aria-`) || 
                key.startsWith(`${activityId}_sorting_`)
            );
            
            return placedItems.length > 0 || hasSavedData;
            
        case ActivityTypes.FILL_IN_A_TABLE:
            // Check if any table cells have content
            const tableInputs = document.querySelectorAll('td input[type="text"]');
            return Array.from(tableInputs).some(input => input.value.trim() !== '');
            
        case ActivityTypes.MULTIPLE_CHOICE:
            // Check if any options are selected
            const selectedOptions = document.querySelectorAll('input[type="radio"]:checked');
            return selectedOptions.length > 0;
            
        case ActivityTypes.MATCHING:
            // Check if any matches have been made
            const matchedItems = document.querySelectorAll('.matching-item.matched');
            return matchedItems.length > 0;
            
        case ActivityTypes.TRUE_FALSE:
            // Check if any true/false options are selected
            const tfOptions = document.querySelectorAll('input[type="radio"]:checked');
            return tfOptions.length > 0;
            
        default:
            return false;
    }
};
