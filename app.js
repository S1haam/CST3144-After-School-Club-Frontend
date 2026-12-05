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

      // stores the ten after-school lessons
      lessons: [
        {
          id: 1,
          subject: "Mathematics",
          location: "Edmonton Green",
          price: 25,
          spaces: 5,
          image: "images/mathematics.jpg",
        },

        {
          id: 2,
          subject: "English",
          location: "Enfield Town",
          price: 10,
          spaces: 5,
          image: "images/english.jpg",
        },

        {
          id: 3,
          subject: "Science",
          location: "Waltham Cross",
          price: 25,
          spaces: 5,
          image: "images/science.jpg",
        },

        {
          id: 4,
          subject: "ICT",
          location: "Hertfordshire",
          price: 25,
          spaces: 5,
          image: "images/ict.jpg",
        },

        {
          id: 5,
          subject: "PE",
          location: "Cheshunt",
          price: 10,
          spaces: 5,
          image: "images/pe.jpg",
        },

        {
          id: 6,
          subject: "Drama",
          location: "Edmonton Green",
          price: 10,
          spaces: 5,
          image: "images/drama.jpg",
        },

        {
          id: 7,
          subject: "French",
          location: "Enfield Town",
          price: 10,
          spaces: 5,
          image: "images/french.jpg",
        },

        {
          id: 8,
          subject: "British Sign Language",
          location: "Waltham Cross",
          price: 10,
          spaces: 5,
          image: "images/bsl.jpg",
        },

        {
          id: 9,
          subject: "Art",
          location: "Hertfordshire",
          price: 10,
          spaces: 5,
          image: "images/art.jpg",
        },

        {
          id: 10,
          subject: "Food Tech",
          location: "Cheshunt",
          price: 15,
          spaces: 5,
          image: "images/food.jpg",
        },
      ],

      // stores selected sorting attribute
      sortType: "subject",

      // controls if lessons are sorted in ascending order
      isAscending: true,

      // stores name entered by customer
      customerName: "",

      // stores phone number entered by the customer
      customerPhone: "",

      // stores the order confirmation message
      orderMessage: "",
    };
  },

  computed: {
    // sorts lessons according to selected attribute and order
    sortedLessons() {
      // creates a copy without changing original lessons array
      return [...this.lessons].sort((a, b) => {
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

    // adds one available lesson space to the shopping cart
    // lesson is the object chosen by the user
    addToCart(lesson) {
      // checks lesson has available spaces
      if (lesson.spaces > 0) {
        // clears the previous order confirmation message
        this.orderMessage = "";

        // stores selected lesson id in cart array
        this.cart.push(lesson.id);

        // reduces the remaining availability by 1
        lesson.spaces--;
      }
    },

    // removes 1 lesson space from shopping cart
    // index identifies the position of the selected cart item
    removeFromCart(index) {
      // gets id of the removed lesson
      const lessonId = this.cart[index];

      // finds the matching lesson in lesson array
      const lesson = this.lessons.find((lesson) => lesson.id === lessonId);
      // removes one item from cart array
      this.cart.splice(index, 1);

      // restores one available space to matching lesson
      if (lesson) {
        lesson.spaces++;
      }
    },

    // handles checkout when customer details are valid
    submitOrder() {
      // prevents checkout when details are invalid
      if (!this.canCheckout) {
        return;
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
