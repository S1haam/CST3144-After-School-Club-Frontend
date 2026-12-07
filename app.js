const { createApp } = Vue;

const app = createApp({
  // returns data used
  data() {
    return {
      // stores which page is currently being displayed
      // the website starts on the homepage
      currentPage: "home",

      // stores ids of leesons added to the shopping cart
      // each id represents one space purchased
      cart: [],

      // stores lessons from backend server
      lessons: [],

      // stores selected sorting attribute
      sortType: "subject",

      // controls if lessons are sorted in ascending order
      isAscending: true,

      // stores the teacher selected by the user
      selectedTeacher: "",

      // stores search term entered by the user
      searchTerm: "",

      // stores ids of lessons returned by the backend search
      searchResults: [],

      // stores name entered by customer
      customerName: "",

      // stores phone number entered by the customer
      customerPhone: "",

      // stores the order confirmation message
      orderMessage: "",
    };
  },
  // retrieves lesson data when the vue application is created
  created() {
    this.fetchData();
  },
  computed: {
    // creates a list of teachers without repeating names
    teacherNames() {
      let teachers = [];

      // checks the teacher assigned to each lesson
      for (let lesson of this.lessons) {
        let fullName = lesson.teacherFirstName + " " + lesson.teacherLastName;

        // only adds the teacher if they are not already listed
        if (!teachers.includes(fullName)) {
          teachers.push(fullName);
        }
      }

      // returns list of teachers
      return teachers;
    },

    // filters and sorts lessons according to the user's selections
    sortedLessons() {
      // creates a copy without changing the original lessons array
      let displayedLessons = [...this.lessons];

      // checks whether the user has entered a search term
      if (this.searchTerm.trim() !== "") {
        // keeps only lessons returned by the backend search
        displayedLessons = displayedLessons.filter((lesson) => {
          return this.searchResults.includes(lesson.id);
        });
      }
      // checks whether the user has selected a teacher
      if (this.selectedTeacher !== "") {
        // keeps only lessons taught by the selected teacher
        displayedLessons = displayedLessons.filter((lesson) => {
          return (
            lesson.teacherFirstName + " " + lesson.teacherLastName ===
            this.selectedTeacher
          );
        });
      }

      // sorts the lessons according to the selected attribute and order
      return displayedLessons.sort((a, b) => {
        // gets the values of selected sorting attribute
        let first = a[this.sortType];
        let second = b[this.sortType];

        // compares values based on selected order
        if (first < second) {
          return this.isAscending ? -1 : 1;
        }

        if (first > second) {
          return this.isAscending ? 1 : -1;
        }

        // keeps order unchanged when values are equal
        return 0;
      });
    },

    // checks that customer name contains letters only
    validName() {
      return /^[a-zA-Z]+$/.test(this.customerName);
    },

    // checks that the phone number contains exactly 11 digits
    validPhone() {
      return /^[0-9]{11}$/.test(this.customerPhone);
    },

    // checks if the customer can move on to checkout
    canCheckout() {
      return this.validName && this.validPhone && this.cart.length > 0;
    },
  },

  methods: {
    // retrieves lesson data from the backend server
    async fetchData() {
      // stores the backend server address
      const url =
        "https://m01036513-after-school-club-backend.onrender.com/lessons";

      // sends a get request to retrieve the lessons
      let response = await fetch(url);

      // converts the json response and updates the lessons array
      this.lessons = await response.json();
    },

    // retrieves matching lessons from the backend
    async searchLessons() {
      // stores the current search term without not needed spaces
      let term = this.searchTerm.trim();

      // clears search results when the search bar is empty
      if (term === "") {
        this.searchResults = [];
        return;
      }

      // creates the url using the entered search term
      const url =
        "https://m01036513-after-school-club-backend.onrender.com/search/" +
        encodeURIComponent(term);

      // sends a get request to the backend
      let response = await fetch(url);

      // converts the response into lesson data
      let results = await response.json();

      // prevents an older search from replacing newer results
      if (term !== this.searchTerm.trim()) {
        return;
      }

      // clears previous search results
      this.searchResults = [];

      // stores the ids of matching lessons
      for (let lesson of results) {
        this.searchResults.push(lesson.id);
      }
    },

    // changes the page displayed by the application
    // page is the name of the view the user wants to open
    // updating currentpage makes vue display the selected view
    changePage(page) {
      this.currentPage = page;
    },

    // changes between shopping art and acivities page
    // function is called when user clicks buy lessons
    toggleCart() {
      // stops cart from working when empt
      if (this.cart.length === 0) {
        return;
      }
      // checks if user is a;ready viewing the cart
      if (this.currentPage === "cart") {
        // returns user tp acitivities page
        this.currentPage = "activities";
      } else {
        // opens cart
        this.currentPage = "cart";
      }
    },

    // checks whether the selected lesson has available spaces
    canAddToCart(lesson) {
      return lesson.spaces > 0;
    },

    // adds one available lesson space to the shopping cart
    // lesson is the object chosen by the user
    addToCart(lesson) {
      // checks lesson has available spaces
      if (this.canAddToCart(lesson)) {
        // clears the previous order confirmation message
        this.orderMessage = "";

        // stores selected lesson id in cart array
        this.cart.push(lesson.id);

        // reduces the remaining availability by 1
        lesson.spaces--;
      }
    },

    // counts how many spaces of a selected lesson are in the cart
    countLesson(lessonId) {
      let count = 0;

      // checks each lesson id stored in the cart
      for (let id of this.cart) {
        // increases the count when the lesson ids match
        if (id === lessonId) {
          count++;
        }
      }

      return count;
    },

    // removes one space of the selected lesson from the cart
    removeFromCart(lessonId) {
      // finds the position of the first matching lesson id
      const index = this.cart.indexOf(lessonId);

      // prevents removal if the lesson is not in the cart
      if (index === -1) {
        return;
      }

      // finds the matching lesson in the lessons array
      const lesson = this.lessons.find((lesson) => lesson.id === lessonId);

      // removes one copy of the lesson id from the cart
      this.cart.splice(index, 1);

      // restores one available space to the matching lesson
      if (lesson) {
        lesson.spaces++;
      }
    },

    // updates remaining lesson spaces in mongodb
    async updateLesson(lesson) {
      // stores updated number of available spaces
      const updateBody = {
        spaces: lesson.spaces,
      };

      // identifies the lesson using its mongodb document id
      const url =
        "https://m01036513-after-school-club-backend.onrender.com/lessons/" +
        lesson._id;

      // defines how the updated lesson data is sent
      const options = {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updateBody),
      };

      // sends the put request to backend
      let response = await fetch(url, options);

      // returns the response from backend
      return response;
    },

    // handles checkout when customer details are valid
    async submitOrder() {
      // prevents checkout when details are invalid
      if (!this.canCheckout) {
        return;
      }

      // stores the customer details and selected lessons
      const order = {
        name: this.customerName,
        phone: this.customerPhone,
        cart: this.cart,
        spaces: this.cart.length,
      };
      // stores backend order route
      const url =
        "https://m01036513-after-school-club-backend.onrender.com/orders";

      // defines how order is sent to the backend
      const options = {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(order),
      };

      // sends order to the backend
      let response = await fetch(url, options);

      // prevents confirmation if the server returns an error
      if (!response.ok) {
        this.orderMessage = "Unable to submit order. Please try again.";
        return;
      }

      // checks each lesson to identify purchased lessons
      for (let lesson of this.lessons) {
        // only updates lessons included in the shopping cart
        if (this.countLesson(lesson.id) > 0) {
          // updates the remaining spaces in mongodb
          let updateResponse = await this.updateLesson(lesson);

          // prevents confirmation if the lesson update fails
          if (!updateResponse.ok) {
            this.orderMessage =
              "Order saved but lesson availability could not be updated.";
            return;
          }
        }
      }

      // displays a temporary order confirmation
      this.orderMessage = "Thank you! Your order has been confirmed.";

      // empties the shopping cart
      this.cart = [];

      // clears the customer details
      this.customerName = "";
      this.customerPhone = "";
    },
  },
});

// connects the vue application to the html element with id app
app.mount("#app");
